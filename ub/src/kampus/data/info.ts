/**
 * Info dan sejarah Universitas Brawijaya, Malang, dari sumber terbuka. Hanya yang ada sumbernya yang ditulis.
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
  wiki: { title: "Wikipedia: Brawijaya University", url: "https://en.wikipedia.org/wiki/Brawijaya_University" },
  detik: { title: "detikJatim: Sejarah Universitas Brawijaya", url: "https://www.detik.com/jatim/berita/d-7213165/sejarah-universitas-brawijaya-lengkap-daftar-jurusan-dan-biaya-kuliahnya" },
  keppres: { title: "Keputusan Presiden No. 196 Tahun 1963 (JDIH BPK)", url: "https://peraturan.bpk.go.id/Download/149312/Keppres%20No%20196%20Tahun%201963.pdf" },
  osm: { title: "OpenStreetMap", url: "https://www.openstreetmap.org/copyright" },
  greenBuilding: { title: "Repository UB: Studi Implementasi Konsep Green Building pada Gedung Rektorat Universitas Brawijaya", url: "https://repository.ub.ac.id/id/eprint/1699/" },
  auditorium: { title: "detikEdu: Mahasiswa Universitas Brawijaya bakal punya 2 gedung baru", url: "https://www.detik.com/edu/perguruan-tinggi/d-6357387/mahasiswa-universitas-brawijaya-bakal-punya-2-gedung-baru-akhir-tahun-ini" },
  majapahit: { title: "Medcom: Padukan arsitektur modern dan Majapahit, intip gedung baru Unibraw", url: "https://www.medcom.id/properti/news-properti/ZkeaZVZk-padukan-arsitektur-modern-dan-majapahit-intip-gedung-baru-unbraw-seharga-rp140-miliar" },
  entrepreneurship: { title: "Medcom: Intip progres pembangunan Gedung Entrepreneurship Unibraw", url: "https://www.medcom.id/properti/news-properti/aNrx18ak-intip-progres-pembangunan-gedung-entrepreneurship-unbraw-senilai-rp127-6-miliar" },
  kompas: { title: "Kompas: Gedung Auditorium dan Entrepreneurship Terpadu Unbraw diresmikan", url: "https://www.kompas.com/properti/read/2024/02/19/080138721/gedung-auditorium-dan-entrepreneurship-terpadu-unbraw-diresmikan" },
  senat: { title: "Senat Akademik UB: Kegiatan", url: "https://sau.ub.ac.id/kegiatan" },
  tua: { title: "Kanal24: Lima fakultas tertua di UB", url: "https://kanal24.co.id/lima-fakultas-tertua-di-ub/" },
  muda: { title: "Kanal24: Lima fakultas termuda di Universitas Brawijaya", url: "https://kanal24.co.id/lima-fakultas-termuda-di-universitas-brawijaya/" },
  masjid: { title: "Kanal24: Lima masjid ikonik di Universitas Brawijaya", url: "https://kanal24.co.id/lima-masjid-ikonik-di-universitas-brawijaya/" },
  yayasan: { title: "Yayasan Universitas Brawijaya", url: "https://yayasan.ub.ac.id/" },
  fkgTinjauan: { title: "FKG UB: Laporan Tinjauan Manajemen 2020", url: "https://fkg.ub.ac.id/wp-content/uploads/2021/06/LAPORAN-TINJAUAN-MANAJEMEN-FKG-2020.pdf" },
  fkgBatu: { title: "Prasetya UB: Peletakan batu pertama pembangunan gedung FKG", url: "https://prasetya.ub.ac.id/penandatanganan-prasasti-dan-peletakan-batu-pertama-pembangunan-gedung-fkg/" },
  fkgProdi: { title: "Masuk PTN: Pendidikan Dokter Gigi Universitas Brawijaya", url: "https://masuk-ptn.com/universitas/universitas-brawijaya/pendidikan-dokter-gigi-560" },
  rsgm: { title: "RSGM Universitas Brawijaya", url: "https://rsgm.ub.ac.id/" },
  rsgmBangun: { title: "Kavling 10: Pembangunan RSGM yang terus berlanjut dari masa ke masa", url: "https://lpmkavling10.com/2022/07/pembangunan-rsgm-yang-terus-berlanjut-dari-masa-ke-masa/" },
  rsgmMandek: { title: "LPM Perspektif: Mahasiswa pertanyakan pembangunan RSGM UB", url: "https://lpmperspektif.com/2022/06/07/tak-kunjung-selesai-mahasiswa-pertanyakan-mangkraknya-pembangunan-rsgm-ub/" },
  rsgmBuka: { title: "Badan Pengelola Usaha UB: Berita", url: "https://bpu.ub.ac.id/category/uncategorized/berita/" },
  rsgmBulan: { title: "Prasetya UB: RSGM gelar Bulan Kesehatan Gigi dan Mulut Nasional", url: "https://prasetya.ub.ac.id/rsgm-gandeng-unilever-gelar-bulan-kesehatan-gigi-dan-mulut-nasional/" },
  fk: { title: "Fakultas Kedokteran UB: Sejarah", url: "https://fk.ub.ac.id/?p=16" },
  fkGpb: { title: "Fakultas Kedokteran UB: Peletakan batu pertama Gedung Pendidikan Bersama", url: "https://fk.ub.ac.id/en/prosesi-peletakan-batu-pertama-gedung-pendidikan-bersama-fk/" },
  fkGpp: { title: "PSDIK FK UB: Orientasi pendidikan 2019/2020", url: "https://pdik.fk.ub.ac.id/en/orientasi-pendidikan-psdik-fkub-ganjil-ta-2019-2020/" },
  gkm: { title: "Kanal24: Filkom UB miliki Gedung Kreativitas Mahasiswa terintegrasi", url: "https://kanal24.co.id/filkom-ub-miliki-gedung-kreativitas-mahasiswa-terintegrasi/" },
  filkomF: { title: "FILKOM UB: Pre-construction meeting Gedung Kemahasiswaan", url: "https://filkom.ub.ac.id/2020/04/09/pre-construction-meeting-pembangunan-gedung-kemahasiswaan-filkom-ub-tahap-i/" },
  rinov: { title: "Radar Malang: Gedung RINOV FILKOM UB resmi dibuka", url: "https://radarmalang.jawapos.com/pendidikan/2610280044/gedung-rinov-filkom-ub-resmi-dibuka-siap-jadi-pusat-pengembangan-riset" },
  feb: { title: "Ensiklopedia Dunia: Fakultas Ekonomi dan Bisnis Universitas Brawijaya", url: "https://p2k.stekom.ac.id/ensiklopedia/Fakultas_Ekonomi_dan_Bisnis_Universitas_Brawijaya" },
  febUtama: { title: "Prasetya UB: Peresmian Gedung Utama FEB UB", url: "https://prasetya.ub.ac.id/peresmian-gedung-utama-feb-ub/" },
  hukum: { title: "Fakultas Hukum UB: Profil", url: "https://hukum.ub.ac.id/en/profil-fh" },
  hukumA: { title: "Prasetya UB: Peresmian gedung baru FH UB", url: "https://prasetya.ub.ac.id/peresmian-gedung-baru-fh-ub/" },
  hukumC: { title: "Fakultas Hukum UB: Pembelajaran modern dan terpadu di tahun 2018", url: "https://hukum.ub.ac.id/fakultas-hukum-ub-wujudkan-akreditasi-internasional-dengan-memfasilitasi-pembelajaran-modern-dan-terpadu-di-tahun-2018/" },
  munir: { title: "detikJatim: Museum HAM Munir di Universitas Brawijaya diresmikan", url: "https://www.detik.com/jatim/budaya/d-7516941/museum-ham-munir-di-universitas-brawijaya-malang-diresmikan" },
  widyaloka: { title: "Peraturan Rektor UB No. 72 Tahun 2016", url: "https://divisihukum.ub.ac.id/produk/422/download" },
  fia: { title: "FIA UB: History of Faculty of Administrative Sciences", url: "https://fia.ub.ac.id/en/?p=61146" },
  fiaE: { title: "FIA UB: Gedung baru harus pacu pengembangan akademik", url: "https://fia.ub.ac.id/en/blog/fakultas/sekjen-kemenristekdikti-gedung-baru-harus-pacu-pengembangan-akademik-di-fia-ub/" },
  fiaMutu: { title: "FIA UB: Manual Mutu 2022", url: "https://fia.ub.ac.id/wp-content/uploads/2025/01/Manual-Mutu-FIAUB-2022-1.pdf" },
  fisip: { title: "FISIP UB: Sejarah", url: "https://fisip.ub.ac.id/profile/history/" },
  fisipAB: { title: "Prasetya UB: FISIP resmikan Gedung Prof. Yogi Sugito dan Prof. Darsono Wisadirana", url: "https://prasetya.ub.ac.id/en/fisip-resmikan-gedung-prof-yogi-sugito-dan-prof-darsono-wisadirana/" },
  fisipC: { title: "FISIP UB: Pembangunan kantin dan open space", url: "https://fisip.ub.ac.id/jumat-berkah-fisip-mulai-pembangunan-kantin-dan-open-space/" },
  fib: { title: "Fakultas Ilmu Budaya UB: Profil fakultas", url: "https://fib.ub.ac.id/profil-fakultas/" },
  fibPedoman: { title: "Fakultas Ilmu Budaya UB: Pedoman Akademik 2024", url: "https://fib.ub.ac.id/wp-content/uploads/2025/05/Pedoman-akademik-FIB-2024.pdf" },
  ft: { title: "Fakultas Teknik UB: Sejarah", url: "https://teknik.ub.ac.id/profil/sejarah/?lang=en" },
  ftRenstra: { title: "Fakultas Teknik UB: Renstra 2011–2020", url: "https://teknik.ub.ac.id/wp-content/uploads/2021/08/Renstra-FTUB-2011-2020.pdf" },
  ftElektro: { title: "Departemen Teknik Elektro UB: Profil", url: "https://elektro.ub.ac.id/s2/profil" },
  ftIndustri: { title: "Departemen Teknik Industri UB: Profil", url: "https://industri.ub.ac.id/profil/" },
  ftKimia: { title: "Departemen Teknik Kimia UB", url: "https://teknikkimia.ub.ac.id/page/8/" },
  stem: { title: "Fakultas STeM UB: Tentang fakultas", url: "https://mipa.ub.ac.id/profil/tentang-fakultas/" },
  stemMath: { title: "Departemen Matematika UB: Sejarah", url: "https://math.ub.ac.id/sejarah" },
  stemBaru: { title: "Prasetya UB: FMIPA bertransformasi menjadi FSTeM", url: "https://prasetya.ub.ac.id/fmipa-bertransformasi-menjadi-fstem/" },
  fapet: { title: "Fakultas Peternakan UB: Buku Pedoman Pendidikan 2019", url: "https://fapet.ub.ac.id/wp-content/uploads/2020/11/Buku-Pedoman-Pendidikan-2019.pdf" },
  fast: { title: "Fakultas Sains dan Teknologi Peternakan UB", url: "https://fast.ub.ac.id/" },
  fapetUtama: { title: "FAST UB: Peresmian penggunaan Gedung Utama Fapet", url: "https://fast.ub.ac.id/peresmian-penggunaan-gedung-utama-fapet-ub/" },
  fapetPasca: { title: "FAST UB: Gedung Pascasarjana Fapet diresmikan Rektor UB", url: "https://fast.ub.ac.id/gedung-pascasarjana-fapet-diresmikan-oleh-rektor-ub/" },
  fbipk: { title: "FBiPK UB: Sejarah", url: "https://fbipk.ub.ac.id/sejarah/" },
  fpik: { title: "FPIK UB: Sejarah", url: "https://fpik.ub.ac.id/?lang=id&page_id=3838" },
  ftab: { title: "RRI: FTAB UB perluas cakupan keilmuan agroindustri dan biosistem", url: "https://rri.co.id/index.php/malang/iptek/2136271/ftab-ub-perluas-cakupan-keilmuan-agroindustri-dan-biosistem" },
  ftp: { title: "FTP UB: Buku Pedoman Pendidikan 2024/2025", url: "https://fsb.ub.ac.id/wp-content/uploads/2025/10/Buku-Pedoman-Pendidikan-FTP-UB-2024-2025-.pdf" },
  vokasi: { title: "Fakultas Vokasi UB: Sejarah", url: "https://vokasi.ub.ac.id/sejarah/" },
  pasca: { title: "Sekolah Pascasarjana UB: Profil", url: "https://spub.ub.ac.id/en/profile/" },
  pustaka: { title: "Perpustakaan UB: Sejarah", url: "https://lib.ub.ac.id/en/profil-perpustakaan/sejarah/" },
  lsih: { title: "LPPT UGM: Kunjungan LSIH UB", url: "https://lppt.ugm.ac.id/?p=439" },
  gor: { title: "Prasetya UB: Peresmian GOR Pertamina-UB", url: "https://prasetya.ub.ac.id/peresmian-gor-pertamina-ub/" },
  sport: { title: "Academia: Gedung Sehat Penyalur Bakat", url: "https://www.academia.edu/30695707/Gedung_Sehat_Penyalur_Bakat" },
  glb: { title: "Repository UB: kajian Gedung Layanan Bersama", url: "https://repository.ub.ac.id/id/eprint/162896/4/BAB%201.pdf" },
  glbStudio: { title: "JatimTimes: UB resmikan studio podcast dan pembelajaran", url: "https://jatimtimes.com/amp/baca/283233/20230207/193500/privacy" },
  rusunawa: { title: "Ngopibareng: Mahasiswa UB senang tinggal di rusunawa yang dibangun kementerian", url: "https://www.ngopibareng.id/timeline/mahasiswa-ub-senang-tinggal-di-rusunawa-yang-dibangun-kementerian-3678913" },
  menwa: { title: "Satmenwa 803 UB: Sejarah", url: "https://satmenwa803ub.wordpress.com/sejarah-menwa-803/" },
  kpri: { title: "Repository UB: Gambaran umum KPRI Universitas Brawijaya", url: "https://repository.ub.ac.id/id/eprint/9198/15/BAB%20IV.pdf" },
  tamu: { title: "BUNA UB: UB Guest House", url: "https://buna.ub.ac.id/unit-usaha/ub-guest-house/" },
  klinik: { title: "BUNA UB: Klinik UB", url: "https://buna.ub.ac.id/en/unit-usaha/klinik-ub/" },
  ukm: { title: "Universitas Brawijaya: FAQ", url: "https://ub.ac.id/id/faq/" },
  sdBss: { title: "Kemendikdasmen: data SD Brawijaya Smart School", url: "https://referensi.data.kemdikbud.go.id/tabs.php?npsn=20533896" },
  lambang: { title: "Kanal24: Mengenal Raden Wijaya pada lambang Universitas Brawijaya", url: "https://kanal24.co.id/mengenal-raden-wijaya-pada-lambang-universitas-brawijaya/" }
} satisfies Record<string, Source>

type Fakultas = Pick<BuildingInfo, "official" | "history" | "sources">
/** Info satu gedung fakultas: fungsi gedungnya, lalu cerita gedungnya sendiri (kalau ada), lalu cerita fakultasnya. */
const bagian = (f: Fakultas, use: string, lain: Partial<BuildingInfo> = {}): BuildingInfo => ({
  ...f, ...lain, use, history: [...lain.history ?? [], ...f.history], sources: [...lain.sources ?? [], ...f.sources]
})
/** Bangunan kecil yang fungsinya terbaca dari namanya di peta. */
const kecil = (use: string): BuildingInfo => ({ use, history: [], sources: [S.osm] })

const FKG: Fakultas = {
  official: "Fakultas Kedokteran Gigi (FKG)",
  history: [
    "Kedokteran gigi di UB bermula sebagai program studi di Fakultas Kedokteran, dengan rekomendasi Konsil Kedokteran Indonesia tertanggal 15 Mei 2008.",
    "Persetujuan menjadi fakultas sendiri keluar pada 9 Oktober 2015, dan dekannya dilantik pada 11 April 2016.",
    "Kompleks ini tumbuh bertahap: dua gedung mulai ditempati Februari 2017, dua lagi awal 2018, lalu batu pertama gedung baru diletakkan pada 10 Juni 2022 untuk menggantikan gedung satu lantai yang sudah tidak cukup."
  ],
  sources: [S.fkgProdi, S.muda, S.fkgTinjauan, S.fkgBatu]
}
const FK: Fakultas = {
  official: "Fakultas Kedokteran (FK)",
  history: ["Berawal dari Sekolah Tinggi Kedokteran Malang yang berdiri pada 14 September 1963, lalu bergabung dengan Universitas Brawijaya pada 14 Januari 1974."],
  sources: [S.fk]
}
const FILKOM: Fakultas = {
  official: "Fakultas Ilmu Komputer (FILKOM)",
  history: [
    "Dimulai pada 27 Oktober 2011 sebagai Program Teknologi Informasi dan Ilmu Komputer (PTIIK), gabungan Teknik Perangkat Lunak dari Fakultas Teknik dan Ilmu Komputer dari Fakultas MIPA. Diresmikan menjadi fakultas pada 10 Desember 2014.",
    "Gedung terbarunya, Gedung Riset dan Inovasi (RINOV), diresmikan pada 28 Oktober 2026 untuk riset teknologi informasi dan kecerdasan buatan."
  ],
  sources: [S.muda, S.rinov]
}
const FEB: Fakultas = {
  official: "Fakultas Ekonomi dan Bisnis (FEB)",
  history: ["Salah satu fakultas tertua. Berdiri pada 27 Juni 1957 sebagai Perguruan Tinggi Ekonomi Malang, bergabung dengan Universitas Brawijaya pada 3 Oktober 1961, dan memakai nama Fakultas Ekonomi dan Bisnis sejak 14 Januari 2011."],
  sources: [S.tua, S.feb]
}
const FH: Fakultas = {
  official: "Fakultas Hukum (FH)",
  history: ["Berdiri pada 1 Juli 1957 sebagai Perguruan Tinggi Hukum dan Pengetahuan Masyarakat, dengan M. Mardjono, S.H. sebagai dekan pertama. Bersama Ekonomi, inilah cikal bakal Universitas Brawijaya."],
  sources: [S.tua, S.hukum]
}
const FIA: Fakultas = {
  official: "Fakultas Ilmu Administrasi (FIA)",
  history: ["Berawal dari Fakultas Administrasi Niaga yang didirikan pada 15 September 1960. Namanya menjadi Fakultas Ketatanegaraan dan Ketataniagaan pada 30 September 1962, lalu Fakultas Ilmu Administrasi sejak 1982."],
  sources: [S.tua, S.fia]
}
const FISIP: Fakultas = {
  official: "Fakultas Ilmu Sosial dan Ilmu Politik (FISIP)",
  history: ["Dimulai pada 3 Februari 2004 sebagai Program Ilmu Sosial dengan dua program studi, Sosiologi dan Ilmu Komunikasi. Menjadi Fakultas Ilmu Sosial pada 2008, dan memakai nama FISIP sejak 8 April 2009."],
  sources: [S.fisip]
}
const FIB: Fakultas = {
  official: "Fakultas Ilmu Budaya (FIB)",
  history: [
    "Akarnya Laboratorium Bahasa Inggris yang didirikan pada 1973, lalu Program Bahasa dan Sastra pada 2006. Resmi menjadi fakultas pada 10 Agustus 2009.",
    "Gedung fakultasnya dibangun di kawasan yang dulu dikenal sebagai Gedung Pusat Pengembangan Ilmu (PPI)."
  ],
  sources: [S.fib, S.fibPedoman]
}
const FT: Fakultas = {
  official: "Fakultas Teknik (FT)",
  history: ["Fakultas Teknik berdiri pada 23 Oktober 1963 dengan Keputusan Menteri PTIP No. 167 Tahun 1963."],
  sources: [S.ft]
}
/** Gedung departemen Fakultas Teknik. */
const teknik = (nama: string, use: string, history: string, sumber: Source): BuildingInfo => bagian(FT, use, { official: `Departemen ${nama}, Fakultas Teknik`, history: [history], sources: [sumber] })
const FSTEM: Fakultas = {
  official: "Fakultas STeM (FSTeM), dulu Fakultas MIPA",
  history: [
    "Dirintis sejak 1981 lewat Laboratorium Sentral. Program MIPA dibuka pada 1987 dan menjadi Fakultas MIPA pada 1993.",
    "Nama FSTeM dipakai sejak 2026 dan diperkenalkan di Hall MIPA Center pada 20 Mei 2026."
  ],
  sources: [S.stem, S.stemMath, S.stemBaru]
}
const FAST: Fakultas = {
  official: "Fakultas Sains dan Teknologi Peternakan (FAST), dulu Fakultas Peternakan",
  history: ["Bermula pada 26 Oktober 1961 sebagai Fakultas Kedokteran Hewan dan Peternakan. Sempat berada di bawah Universitas Airlangga mulai 1 Juli 1962 dan kembali ke Universitas Brawijaya pada 1963. Menjadi Fakultas Peternakan sejak 1 Januari 1973."],
  sources: [S.fapet, S.fast]
}
const FBIPK: Fakultas = {
  official: "Fakultas Bio-Industri Pertanian dan Kehutanan (FBiPK), dulu Fakultas Pertanian",
  history: [
    "Didirikan pada 10 November 1960 sebagai Fakultas Pertanian Universitas Kotapraja Malang. Sempat berada di bawah Universitas Airlangga mulai 1 Juli 1962, lalu kembali ke Universitas Brawijaya pada 5 Januari 1963.",
    "Nama FBiPK dipakai sejak 2026, dengan Peraturan Rektor No. 44 Tahun 2026."
  ],
  sources: [S.fbipk, S.tua]
}
const FPIK: Fakultas = {
  official: "Fakultas Perikanan dan Ilmu Kelautan (FPIK)",
  history: ["Berakar dari Perguruan Tinggi Jurusan Perikanan Laut yang didirikan Yayasan Pendidikan Probolinggo pada 28 Oktober 1962. Pada 1977 menjadi bagian Fakultas Peternakan dan Perikanan, berdiri sendiri pada 1982, dan memakai nama FPIK sejak 2008."],
  sources: [S.fpik]
}
const FTAB: Fakultas = {
  official: "Fakultas Teknologi Agroindustri dan Biosistem (FTAB), dulu Fakultas Teknologi Pertanian",
  history: [
    "Dibuka pada 1975 sebagai jurusan di Fakultas Pertanian, lalu menjadi Fakultas Teknologi Pertanian pada 26 Januari 1998.",
    "Berganti nama menjadi FTAB pada Dies Natalis ke-28, Januari 2026, karena bidangnya sudah meluas ke teknik lingkungan, teknik bioproses dan bioteknologi."
  ],
  sources: [S.ftp, S.ftab]
}
const VOKASI: Fakultas = {
  official: "Fakultas Vokasi (FV)",
  history: ["Program diploma UB disatukan menjadi Program Pendidikan Vokasi pada 2009. Berdiri sebagai fakultas lewat Peraturan Rektor No. 93 Tahun 2021 dan diresmikan pada 2 Februari 2022."],
  sources: [S.vokasi, S.muda]
}
const PUSTAKA: Fakultas = {
  official: "Perpustakaan Universitas Brawijaya",
  history: [
    "Perpustakaan berdiri bersama universitasnya pada 5 Januari 1963, awalnya di Jl. Guntur No. 1, dan pindah ke kampus ini pada 1965 dengan bangunan seluas 400 m².",
    "Gedung 3.000 m² diresmikan pada 24 Februari 1984 dan diperluas pada 1987. Pada 2009 dibangun gedung baru seluas 4.320 m², sehingga luas seluruhnya sekitar 8.500 m²."
  ],
  sources: [S.pustaka]
}
const ASRAMA: BuildingInfo = { official: "Asrama mahasiswa Universitas Brawijaya", use: "Tempat tinggal mahasiswa di dalam kampus.", history: [], sources: [S.osm] }

/** Yang pertama cocok dengan nama gedung yang dipakai: yang khusus ditulis sebelum yang umum. */
export const buildingInfo: ReadonlyArray<readonly [RegExp, BuildingInfo]> = [
  [/^Gedung Rektorat$/i, {
    official: "Gedung Rektorat Universitas Brawijaya",
    use: "Kantor pimpinan universitas: 7 lantai perkantoran dan 1 lantai ruang pertemuan.",
    history: [
      "Menara berdinding krem dengan atap limas bersusun dan puncak runcing ini menghadap Lapangan Rektorat, dengan bundaran berkolam di depannya.",
      "Sebagian kantor pimpinan kemudian dipindah ke gedung auditorium baru di sebelah Samantha Krida, yang kini bernama Pandhita Majapahit."
    ],
    sources: [S.greenBuilding, S.auditorium],
    unggulan: true
  }],
  [/^Gedung Rektorat Lama$/i, { use: "Gedung perkantoran universitas di belakang Rektorat, yang di peta disebut Rektorat lama.", history: [], sources: [S.osm] }],
  [/^Gedung Rektorat Junction$/i, { use: "Gedung penghubung antara Gedung Rektorat dan Rektorat lama.", history: [], sources: [S.osm] }],
  [/^Gedung Senat/i, { official: "Gedung Senat dan Studio UB TV", use: "Kantor senat universitas dan studio UB TV, televisi kampus Universitas Brawijaya.", history: [], sources: [S.osm] }],
  [/^Samantha Krida/i, {
    official: "Gedung Samantha Krida, akrab disebut Sakri",
    use: "Gedung serbaguna untuk wisuda, upacara, lomba dan acara besar kampus.",
    history: ["Di sinilah wisuda UB biasa digelar. Dies natalis dan rapat senat terbuka fakultas juga diadakan di sini."],
    sources: [S.ftab, S.auditorium],
    unggulan: true
  }],
  [/^Gedung Pandhita Majapahit/i, {
    official: "Gedung Pandhita Majapahit, dibangun sebagai Gedung Auditorium Brawijaya",
    built: "Oktober 2021 sampai April 2023, diresmikan 18 Februari 2024",
    use: "Auditorium berkapasitas 800 orang dan perkantoran pimpinan universitas.",
    history: [
      "Dibangun Kementerian PUPR di bekas lahan Gedung Kebudayaan Mahasiswa: 6 lantai, luas 9.579 m², dengan kursi teleskopik dan panel akustik. Diresmikan Menteri PUPR Basuki Hadimuljono.",
      "Dinding bata eksposnya mengangkat arsitektur Majapahit, selaras dengan gedung-gedung lain di kampus."
    ],
    sources: [S.kompas, S.auditorium, S.majapahit, S.senat],
    unggulan: true
  }],
  [/^Gedung Tekno Enterpreneurship/i, {
    official: "Gedung Entrepreneurship Terpadu Universitas Brawijaya",
    built: "Diresmikan 18 Februari 2024",
    use: "Pusat kewirausahaan dan inkubasi bisnis kampus.",
    history: ["Diresmikan bersama auditorium baru oleh Menteri PUPR Basuki Hadimuljono. Lantai 5 sampai 10 seluas 4.194 m² dibangun kementerian, sehingga luas seluruhnya 7.294 m²."],
    sources: [S.kompas, S.entrepreneurship],
    unggulan: true
  }],
  [/^Gedung Layanan Bersama$/i, {
    official: "Gedung Layanan Bersama (GLB)",
    built: "Mulai dipakai 2015",
    use: "Kantor lembaga pengembangan, unit usaha dan urusan internasional universitas, serta ruang kuliah.",
    history: ["Gedung 10 lantai dengan basement ini melayani urusan di dalam maupun luar kampus. Di lantai 10 ada studio podcast dan pembelajaran yang dibuka pada Februari 2023."],
    sources: [S.glb, S.glbStudio],
    unggulan: true
  }],
  [/^Masjid Raden Patah/i, {
    official: "Masjid Raden Patah Universitas Brawijaya",
    built: "Berdiri 1975, dibangun ulang mulai 2010, diresmikan kembali 6 April 2018",
    use: "Masjid utama universitas dan induk masjid-masjid fakultas.",
    history: [
      "Saat pertama berdiri, daya tampungnya hanya sekitar 200 jamaah. Bangunan lamanya dirombak total dan diganti masjid bergaya Majapahit, yang sekarang menampung 4.500 sampai 7.000 jamaah.",
      "Namanya dari Raden Patah, pendiri Kesultanan Demak, yang dalam tradisi Jawa disebut putra Prabu Brawijaya."
    ],
    facts: ["Punya menara pandang, taman pendidikan Al-Qur'an dan kantin."],
    sources: [S.yayasan, S.masjid],
    unggulan: true
  }],
  [/^Perpustakaan Gedung Baru/i, bagian(PUSTAKA, "Gedung kedua perpustakaan, lima lantai.", { built: "2009" })],
  [/^Perpustakaan/i, { ...bagian(PUSTAKA, "Lantai 1 untuk layanan dan taman dalam, lantai 2 untuk koleksi buku, referensi, skripsi dan tesis.", { built: "Diresmikan 24 Februari 1984" }), unggulan: true }],

  [/^FKG RSGM/i, {
    official: "Rumah Sakit Gigi dan Mulut Universitas Brawijaya (RSGM UB)",
    built: "Batu pertama 30 Oktober 2017, soft launching 29 Agustus 2025",
    use: "Rumah sakit gigi untuk umum, sekaligus rumah sakit pendidikan bagi mahasiswa FKG.",
    history: [
      "Digagas pada 2016 dan dibangun di lahan FKG seluas 2.813 m². Pembangunannya beberapa kali terhenti, termasuk saat pandemi, sehingga baru dibuka hampir delapan tahun setelah batu pertama.",
      "Ini rumah sakit ketiga milik UB, setelah RSUB dan rumah sakit hewan. Pada 7 sampai 9 Oktober 2025 di sini digelar Bulan Kesehatan Gigi Nasional."
    ],
    facts: ["Layanannya antara lain gawat darurat gigi, gigi umum, gigi anak, bedah mulut, konservasi, prostodonti, ortodonti, periodonsia, penyakit mulut dan radiologi."],
    sources: [S.rsgm, S.rsgmBangun, S.rsgmMandek, S.rsgmBuka, S.rsgmBulan],
    unggulan: true
  }],
  [/^FKG Kuliah/i, { ...bagian(FKG, "Gedung kuliah Fakultas Kedokteran Gigi, tepat di sebelah rumah sakit giginya."), unggulan: true }],
  [/^FKG/i, { ...bagian(FKG, "Gedung Fakultas Kedokteran Gigi."), unggulan: true }],

  [/^FK GPB/i, bagian(FK, "Gedung pendidikan yang dipakai bersama program-program studi Fakultas Kedokteran.", { official: "Gedung Pendidikan Bersama (GPB), Fakultas Kedokteran", built: "Batu pertama 16 Juni 2015", history: ["Gedung bertingkat tinggi ini didirikan di belakang gedung Faal dan Graha Medika."], sources: [S.fkGpb], unggulan: true })],
  [/^FK GPP/i, bagian(FK, "Gedung Pusat Pendidikan: enam lantai, dengan auditorium di lantai teratas.", { official: "Gedung Pusat Pendidikan (GPP), Fakultas Kedokteran", sources: [S.fkGpp] })],
  [/^Musala FK/i, bagian(FK, "Musala Fakultas Kedokteran.")],
  [/^(Fakultas )?Kedokteran$/i, bagian(FK, "Gedung kuliah dan laboratorium Fakultas Kedokteran.")],

  [/^FILKOM GKM/i, bagian(FILKOM, "Gedung Kreativitas Mahasiswa: ruang terbuka di lantai 1, sekretariat lembaga mahasiswa di lantai 2, ruang kerja bersama di lantai 3, ruang pertemuan di lantai 4.", {
    official: "Gedung Kreativitas Mahasiswa (GKM), FILKOM", built: "Diresmikan 2 Januari 2022",
    facts: ["Atapnya dipakai untuk mencoba drone dan robot buatan mahasiswa."], sources: [S.gkm], unggulan: true
  })],
  [/^FILKOM F$/i, bagian(FILKOM, "Gedung tertinggi FILKOM, 12 lantai.", { sources: [S.filkomF], unggulan: true })],
  [/^FILKOM G$/i, bagian(FILKOM, "Laboratorium dan Auditorium Algoritma di lantai 2.")],
  [/^FILKOM Gedung Riset/i, bagian(FILKOM, "Gedung riset FILKOM.")],
  [/^FILKOM/i, bagian(FILKOM, "Gedung kuliah dan kegiatan Fakultas Ilmu Komputer.")],

  [/^FEB Gedung Utama/i, bagian(FEB, "Gedung utama FEB: ruang kuliah dan perkantoran.", { built: "Diresmikan 16 Juni 2014", history: ["Diresmikan Rektor Yogi Sugito bersama Klinik Bisnis UMKM dan ruang ikatan alumni. Waktu itu disebut gedung tertinggi di UB, dan lantainya dipakai bertahap."], sources: [S.febUtama], unggulan: true })],
  [/^Fakultas Ekonomi.*Dekanat/i, bagian(FEB, "Kantor dekan dan layanan fakultas.")],
  [/^Fakultas Ekonomi.*(UKM|Unitas)/i, bagian(FEB, "Ruang kegiatan mahasiswa FEB.")],
  [/^Fakultas Ekonomi.*Pasca/i, bagian(FEB, "Gedung program pascasarjana FEB.")],
  [/^(Fakultas Ekonomi|International Business)/i, bagian(FEB, "Gedung kuliah FEB.")],

  [/Widyaloka/i, {
    official: "Gedung Widyaloka",
    use: "Gedung pertemuan untuk seminar, kuliah tamu dan acara kampus, dengan daya tampung 450 orang.",
    history: ["Mudah dikenali dari atap lebarnya yang mengerucut. Gedung ini termasuk fasilitas UB yang bisa disewa untuk umum."],
    sources: [S.widyaloka],
    unggulan: true
  }],
  [/^Fakultas Hukum Gedung A/i, bagian(FH, "Kantor dekan, layanan akademik, ruang dosen dan ruang kuliah.", { built: "Dibangun mulai 2008, diresmikan 20 Maret 2010", history: ["Gedung enam lantai seluas 4.900 m² ini diresmikan Rektor Yogi Sugito. Di dalamnya sejak awal ada laboratorium hukum dan ruang peradilan untuk latihan sidang."], sources: [S.hukumA], unggulan: true })],
  [/^Fakultas Hukum Gedung B/i, bagian(FH, "Ruang kuliah dan Museum HAM Munir.", { history: ["Museum HAM Munir diresmikan di sini pada 27 Agustus 2024, setelah koleksinya dipindahkan dari Kota Batu. Isinya foto, dokumen dan benda-benda perjuangan Munir, alumnus Fakultas Hukum UB."], facts: ["Ruang kerja Munir semasa menjadi ketua senat mahasiswa ditata kembali di museum ini."], sources: [S.munir], unggulan: true })],
  [/^Fakultas Hukum Gedung C/i, bagian(FH, "Laboratorium hukum, program doktor dan auditorium.", { sources: [S.hukumC] })],

  [/^FIA E$/i, bagian(FIA, "Kantin, bank dan ruang dosen di lantai 1, ruang kuliah di lantai atasnya.", { built: "2015 sampai 2017", history: ["Diresmikan Sekretaris Jenderal Kemenristekdikti bersama Rektor UB setelah dua tahun dibangun."], sources: [S.fiaE], unggulan: true })],
  [/^FIA A$/i, bagian(FIA, "Gedung empat lantai, salah satu gedung utama FIA.", { sources: [S.fiaMutu] })],
  [/^FIA [B-D]$/i, bagian(FIA, "Gedung kuliah dan kantor FIA.")],
  [/^FIA Mushola/i, bagian(FIA, "Masjid Fakultas Ilmu Administrasi, dua lantai dengan kubah kecil.", { official: "Masjid Baitul 'Alim, FIA", built: "Diresmikan Juli 2017", sources: [S.masjid] })],
  [/^FIA Galeri/i, bagian(FIA, "Galeri administrasi dan kearsipan FIA.")],
  [/^FIA Gelanggang/i, bagian(FIA, "Gelanggang olahraga FIA.")],
  [/^FIA Gazebo/i, bagian(FIA, "Tempat duduk dan belajar bersama di halaman FIA.")],

  [/^FISIP Gedung A/i, bagian(FISIP, "Ruang kuliah dan kantor FISIP.", { built: "Diresmikan 24 Maret 2014", history: ["Gedung A dan B diresmikan bersamaan dan diberi nama Prof. Darsono Wisadirana dan Prof. Yogi Sugito."], sources: [S.fisipAB] })],
  [/^FISIP Gedung B/i, bagian(FISIP, "Ruang kuliah, dengan Masjid Ibnu Khaldun di lantai 7.", { built: "Diresmikan 24 Maret 2014", history: ["Gedung A dan B diresmikan bersamaan dan diberi nama Prof. Darsono Wisadirana dan Prof. Yogi Sugito."], facts: ["Masjidnya menyatu dengan gedung, jadi tidak punya kubah."], sources: [S.fisipAB, S.masjid], unggulan: true })],
  [/^FISIP Gedung C/i, bagian(FISIP, "Kantor dekan, layanan akademik dan kemahasiswaan, serta parkir mobil.", { sources: [S.fisipC] })],
  [/^FISIP/i, bagian(FISIP, "Penghubung antara gedung-gedung FISIP.")],
  [/^Fakultas Ilmu Budaya/i, bagian(FIB, "Ruang kuliah dan kantor Fakultas Ilmu Budaya.")],

  [/^FT Mushola/i, bagian(FT, "Masjid Fakultas Teknik, dua lantai.", { official: "Masjid Al Hadiid, Fakultas Teknik", built: "Diresmikan Oktober 2019", history: ["Tadinya musala yang sudah ada sejak 1980-an, lalu dibangun kembali dan dibuka pada Dies Natalis ke-56 Fakultas Teknik."], sources: [S.masjid] })],
  [/^FT Dekanat/i, { ...bagian(FT, "Kantor dekan dan layanan Fakultas Teknik.", { history: ["Pada 1963 fakultas ini dimulai dari Teknik Sipil dan Teknik Mesin. Kemudian menyusul Pengairan (1976), Elektro (1978), Arsitektur (1983), Perencanaan Wilayah dan Kota (1998), Industri (2005) dan Kimia (2011)."], sources: [S.ftRenstra, S.ftKimia] }), unggulan: true }],
  [/^FT Arsitektur/i, teknik("Arsitektur", "Gedung Departemen Arsitektur.", "Departemen Arsitektur dibuka pada 1983.", S.ftRenstra)],
  [/^FT Perencanaan/i, teknik("Perencanaan Wilayah dan Kota", "Gedung Departemen Perencanaan Wilayah dan Kota.", "Departemen ini dibuka pada 1998.", S.ftRenstra)],
  [/^FT Pengairan Lab/i, teknik("Teknik Pengairan", "Laboratorium hidrolika, tempat percobaan aliran air.", "Teknik Pengairan adalah jurusan ketiga di Fakultas Teknik, dibuka pada 1976.", S.ftRenstra)],
  [/^FT Pengairan/i, teknik("Teknik Pengairan", "Gedung Departemen Teknik Pengairan.", "Teknik Pengairan adalah jurusan ketiga di Fakultas Teknik, dibuka pada 1976.", S.ftRenstra)],
  [/^FT Sipil Pasca/i, teknik("Teknik Sipil", "Gedung pascasarjana Teknik Sipil.", "Teknik Sipil adalah jurusan pertama di Fakultas Teknik, dibuka pada 1963.", S.ftRenstra)],
  [/^FT Sipil Lab|^FT Lab/i, teknik("Teknik Sipil", "Laboratorium Teknik Sipil untuk menguji bahan, tanah dan jalan.", "Teknik Sipil adalah jurusan pertama di Fakultas Teknik, dibuka pada 1963.", S.ftRenstra)],
  [/^FT Industri/i, teknik("Teknik Industri", "Gedung Departemen Teknik Industri.", "Dimulai sebagai program studi pada 24 Juni 2005 dan menjadi jurusan pada 15 Agustus 2013.", S.ftIndustri)],
  [/^Teknik Elektro HME/i, teknik("Teknik Elektro", "Ruang himpunan mahasiswa elektro.", "Teknik Elektro didirikan pada Oktober 1978.", S.ftElektro)],
  [/^FT Elektro/i, teknik("Teknik Elektro", "Gedung Departemen Teknik Elektro.", "Teknik Elektro didirikan pada Oktober 1978.", S.ftElektro)],
  [/^FT HMM/i, teknik("Teknik Mesin", "Ruang himpunan mahasiswa mesin.", "Teknik Mesin termasuk dua jurusan pertama Fakultas Teknik pada 1963.", S.ftRenstra)],
  [/^FT Mesin/i, teknik("Teknik Mesin", "Gedung Departemen Teknik Mesin.", "Teknik Mesin termasuk dua jurusan pertama Fakultas Teknik pada 1963.", S.ftRenstra)],
  [/^(FT Kimia|Teknik Kimia C)/i, teknik("Teknik Kimia", "Gedung Departemen Teknik Kimia.", "Program sarjana Teknik Kimia dibuka pada 2011.", S.ftKimia)],
  [/^FT BEM/i, bagian(FT, "Ruang badan eksekutif mahasiswa Fakultas Teknik.")],
  [/^FT /i, bagian(FT, "Gedung kuliah bersama Fakultas Teknik.")],

  [/^FSTeM CENTER/i, bagian(FSTEM, "MIPA Center: hall pertemuan dan ruang kuliah.", { unggulan: true })],
  [/^FSTeM Gedung Biologi/i, bagian(FSTEM, "Gedung Departemen Biologi.")],
  [/^FSTeM Gedung Biomol/i, bagian(FSTEM, "Laboratorium biologi molekuler.")],
  [/^FSTeM Gedung Fisika/i, bagian(FSTEM, "Gedung Departemen Fisika.")],
  [/^FSTeM Gedung Kimia/i, bagian(FSTEM, "Gedung Departemen Kimia.")],
  [/^FSTeM/i, bagian(FSTEM, "Gedung kuliah dan laboratorium FSTeM.")],

  [/^FAST Gedung 3/i, bagian(FAST, "Gedung utama fakultas, delapan lantai.", { built: "2012 sampai 2014, diresmikan 16 Juni 2014", history: ["Dibangun dalam tiga tahap. Saat diresmikan Rektor Yogi Sugito, baru empat lantai yang dipakai."], sources: [S.fapetUtama], unggulan: true })],
  [/^FAST Gedung Pascasarjana/i, bagian(FAST, "Gedung program pascasarjana.", { built: "Diresmikan 27 Januari 2023", sources: [S.fapetPasca] })],
  [/^Masjid Al-A'raf/i, bagian(FAST, "Masjid fakultas, dua lantai dengan kubah di atasnya.", { official: "Masjid Al-A'raf", sources: [S.masjid] })],
  [/^FAST Gedung Kantin/i, bagian(FAST, "Kantin fakultas.")],
  [/^FAST Gedung UKM/i, bagian(FAST, "Ruang kegiatan mahasiswa fakultas.")],
  [/^FAST/i, bagian(FAST, "Gedung kuliah dan laboratorium peternakan.")],

  [/^FBiPK Gedung Sosek/i, bagian(FBIPK, "Gedung Departemen Sosial Ekonomi Pertanian.", { history: ["Sosial Ekonomi Pertanian adalah satu dari dua jurusan pertama fakultas ini."] })],
  [/^FBiPK Gedung BP/i, bagian(FBIPK, "Gedung Departemen Budidaya Pertanian.")],
  [/^FBiPK Gedung HPT/i, bagian(FBIPK, "Gedung Departemen Hama dan Penyakit Tumbuhan.")],
  [/^FBiPK Ilmu Tanah/i, bagian(FBIPK, "Gedung Departemen Ilmu Tanah.")],
  [/^FBiPK Gedung Pasca/i, bagian(FBIPK, "Gedung program pascasarjana.")],
  [/^FBiPK Mushola/i, bagian(FBIPK, "Musala fakultas.")],
  [/^FBiPK Gedung Kantin/i, bagian(FBIPK, "Kantin fakultas.")],
  [/^FBiPK UKM/i, bagian(FBIPK, "Ruang kegiatan mahasiswa fakultas.")],
  [/^FBiPK/i, bagian(FBIPK, "Gedung kuliah dan kantor fakultas.")],

  [/^FPIK Gedung B$/i, bagian(FPIK, "Gedung utama fakultas.", { unggulan: true })],
  [/^FPIK.*UKM/i, bagian(FPIK, "Ruang kegiatan mahasiswa fakultas.")],
  [/^FPIK.*Ichtyologi/i, bagian(FPIK, "Laboratorium iktiologi, ilmu tentang ikan.")],
  [/^FPIK.*Biokimia/i, bagian(FPIK, "Laboratorium biokimia.")],
  [/^Mushola Bahrul Ulum/i, bagian(FPIK, "Musala fakultas.")],
  [/^FPIK/i, bagian(FPIK, "Gedung kuliah dan laboratorium fakultas.")],
  [/^FTAB/i, bagian(FTAB, "Gedung kuliah dan laboratorium fakultas.")],
  [/^FV UB/i, bagian(VOKASI, "Kantor pusat Fakultas Vokasi.")],
  [/^Vokasi UB/i, bagian(VOKASI, "Gedung kuliah Fakultas Vokasi.")],
  [/^Sekolah Pascasarjana/i, {
    official: "Sekolah Pascasarjana Universitas Brawijaya",
    use: "Kuliah magister dan doktor lintas bidang, antara lain pengelolaan lingkungan dan kajian wanita.",
    history: ["Dimulai pada 1981 sebagai kerja sama dengan Universitas Gadjah Mada. Berjalan sendiri sejak 27 Februari 1993 dengan tiga program studi, dan bernama Sekolah Pascasarjana sejak akhir 2021."],
    sources: [S.pasca]
  }],

  [/^Laboratorium Sentral Ilmu Hayati/i, {
    official: "Laboratorium Sentral Ilmu Hayati (LSIH)", built: "Lembaganya berdiri 2007",
    use: "Laboratorium bersama untuk penelitian ilmu hayati dan layanan pengujian.",
    history: ["Berada langsung di bawah koordinasi rektor, dan mendapat akreditasi laboratorium penguji dari Komite Akreditasi Nasional pada 2012."],
    sources: [S.lsih], unggulan: true
  }],
  [/^Gedung Olahraga Pertamina/i, {
    official: "GOR Pertamina Universitas Brawijaya", built: "Diresmikan 2 Desember 2009",
    use: "Gedung olahraga dalam ruangan untuk latihan dan pertandingan, dengan sekitar 600 tempat penonton.",
    history: ["Dulunya lapangan basket terbuka. Gedung 1.800 m² ini dibangun dengan dana kemitraan PT Pertamina sekitar Rp6 miliar."],
    sources: [S.gor], unggulan: true
  }],
  [/^UB Sport Center/i, { official: "UB Sport Center, dibangun sebagai Sport Club House Pertamina-UB", built: "Diresmikan 18 September 2013", use: "Pusat olahraga Universitas Brawijaya.", history: ["Dibangun dengan bantuan PT Pertamina, seperti GOR Pertamina di dalam kampus."], sources: [S.sport], unggulan: true }],
  [/^Klinik Universitas/i, { official: "Klinik Universitas Brawijaya", use: "Layanan kesehatan untuk mahasiswa, pegawai dan masyarakat umum.", history: [], sources: [S.klinik] }],
  [/^Guesthouse UB/i, { official: "UB Guest House", use: "Penginapan milik universitas, dengan ruang pertemuan dan kedai kopi.", history: ["Salah satu unit usaha nonakademik Universitas Brawijaya, terbuka untuk tamu umum."], sources: [S.tamu] }],
  [/^KPRI UB/i, { official: "Koperasi Pegawai Republik Indonesia (KPRI) Universitas Brawijaya", built: "Koperasinya berbadan hukum sejak 12 Mei 1969", use: "Koperasi pegawai universitas.", history: ["Semula bernama Koperasi Pegawai Negeri, dan memakai nama KPRI sejak rapat anggota pada 19 Desember 1995."], sources: [S.kpri] }],
  [/^Satuan Resimen Mahasiswa/i, { official: "Satuan Resimen Mahasiswa 803 Universitas Brawijaya", built: "Satuannya berdiri 2 September 1977", use: "Markas resimen mahasiswa.", history: ["Berawal dari tiga mahasiswa UB yang dikirim mengikuti kursus kader pimpinan di Jakarta pada 1976. Pendidikan dasar pertamanya digelar pada Agustus 1977."], sources: [S.menwa] }],
  [/^Rusunawa Kertabhumi/i, { official: "Rusunawa Griya Kertabhumi", built: "Juli sampai Desember 2018, diresmikan 6 September 2019", use: "Rumah susun sewa untuk 196 mahasiswa.", history: ["Dibangun Kementerian PUPR dengan 50 unit tipe 24 yang sudah berperabot, dua di antaranya untuk penghuni difabel."], sources: [S.rusunawa], unggulan: true }],
  [/^Rusunawa/i, { use: "Rumah susun sewa untuk mahasiswa.", history: [], sources: [S.osm] }],
  [/^Asrama UB/i, ASRAMA],
  [/^(UKM|Gedung UKM3)$/i, { official: "Gedung Unit Kegiatan Mahasiswa", use: "Sekretariat unit kegiatan mahasiswa tingkat universitas.", history: ["UB punya 45 unit kegiatan mahasiswa: 20 olahraga, 7 penalaran, 7 kesenian, 6 minat khusus dan 5 kerohanian."], sources: [S.ukm] }],
  [/^SD Brawijaya Smart School/i, { official: "SD Brawijaya Smart School (BSS)", built: "Sekolahnya berdiri 5 Agustus 1995", use: "Sekolah dasar di bawah Universitas Brawijaya.", history: ["Dulu dikelola Yayasan Dharma Wanita Persatuan Universitas Brawijaya, lalu dialihkan ke universitas dengan keputusan rektor pada 23 Juli 2009. BSS kini mengelola PAUD, SD, SMP dan SMA."], sources: [S.sdBss, S.yayasan] }],
  [/^Brawijaya Children Centre/i, kecil("Tempat penitipan dan pendidikan anak usia dini di kampus.")],
  [/^LKM$/i, kecil("Kantor lembaga kedaulatan mahasiswa.")],
  [/^Ikatan Alumni/i, kecil("Kantor ikatan alumni Universitas Brawijaya.")],
  [/^Taman Membaca/i, kecil("Tempat membaca di dekat asrama.")],
  [/^BMU El/i, kecil("Unit usaha kampus.")],
  [/^(BNI|Bank Central Asia)$/i, kecil("Kantor layanan bank di kampus.")],
  [/^Cafetaria/i, kecil("Tempat makan mahasiswa.")],
  [/^Mushola Baitul Ilmi/i, kecil("Musala di dalam kampus.")],
  [/^Pos Gerbang/i, kecil("Pos jaga di gerbang kampus.")],
  [/^Pos /i, kecil("Pos jaga keamanan kampus.")],
  [/^Rumah Genset/i, kecil("Rumah pembangkit listrik cadangan.")]
]

/** Cerita kampus (panel "Tentang kampus"). */
export const campusStory: BuildingInfo = {
  official: "Universitas Brawijaya · Jl. Veteran, Malang",
  built: "Negeri sejak 5 Januari 1963 (berawal 1957)",
  use: "Kampus utama Universitas Brawijaya di Ketawanggede, Lowokwaru, Kota Malang.",
  history: [
    "Pada 1957 di Malang dibuka cabang Universitas Sawerigading Makassar dengan dua fakultas, Hukum dan Ekonomi. Pada 1 Juli 1960 namanya menjadi Universitas Kotapraja Malang.",
    "Nama Universitas Brawijaya diberikan Presiden Soekarno lewat telegram No. 258/K/1961 tertanggal 11 Juli 1961. Nama Brawijaya diambil dari gelar raja-raja Majapahit.",
    "UB beserta semua fakultasnya menjadi universitas negeri pada 5 Januari 1963 (Keputusan Menteri PTIP No. 1 Tahun 1963, dikukuhkan Keputusan Presiden No. 196 Tahun 1963); tanggal itu diperingati sebagai Dies Natalis UB.",
    "Lambang UB diambil dari arca Harihara, perwujudan Raden Wijaya, raja pertama Majapahit. Patungnya berdiri di depan gerbang Jalan Veteran.",
    "Gedung-gedung barunya memakai bata merah ekspos, konsep Majapahit yang menyelaraskan kawasan kampus."
  ],
  sources: [S.detik, S.keppres, S.wiki, S.lambang, S.majapahit]
}

/** Info gedung di dalam kampus; gedung kota di sekitarnya hanya punya keterangan umum. */
export function infoOf(b: Building): BuildingInfo | null {
  if (!b.campus) return null
  for (const [re, info] of buildingInfo) if (re.test(b.name)) return info
  return null
}
