/** Memilihkan pembangun untuk tiap gedung kampus dan memasang hasilnya ke adegan. */
import type { Building } from "../../campus.ts"
import { aula } from "./aula.ts"
import { amfiteater } from "./amfiteater.ts"
import * as barat from "./barat.ts"
import { campusCenter } from "./campus-center.ts"
import * as laut from "./barat-laut.ts"
import { balaiKomersial } from "./komersial.ts"
import { ligaFilm } from "./liga-film.ts"
import { gedungLogam, kampusSeni, serambiSoemardja } from "./fsrd.ts"
import { jembatanSappk, labtekA, labtekBC, pilotisGeodesi } from "./labtek-ix.ts"
import { kriyaTekstil, teknikLingkungan } from "./lingkungan.ts"
import { LABTEK_V, LABTEK_VI, LABTEK_VII, LABTEK_VIII, labtekKembar } from "./labtek.ts"
import { labtekBiru } from "./biru.ts"
import { segiDelapan } from "./oktagon.ts"
import { sabuga } from "./sabuga.ts"
import { paviliunGerbang } from "./paviliun-gerbang.ts"
import * as fisika from "./fisika.ts"
import * as sipil from "./sipil.ts"
import { pusatInformasi } from "./pusat-informasi.ts"
import * as selatan from "./selatan.ts"
import * as tepi from "./tepi-timur.ts"
import { Tukang, B } from "./tukang.ts"
import * as timur from "./timur.ts"
import { sekretariatUkm } from "./ukm.ts"
import * as utara from "./utara.ts"
import * as ftmd from "./ftmd.ts"

type Pembangun = (t: Tukang, b: Building) => void

/** Pembangun khusus menurut nomor OSM. */
const khusus: Readonly<Record<number, Pembangun>> = {
  119419735: (t, b) => labtekKembar(t, b, LABTEK_V),
  119419729: (t, b) => labtekKembar(t, b, LABTEK_VI),
  119414691: (t, b) => labtekKembar(t, b, LABTEK_VII),
  119422837: (t, b) => labtekKembar(t, b, LABTEK_VIII),
  119414694: (t, b) => aula(t, b, true),
  119419739: (t, b) => aula(t, b, false),
  119418838: fisika.fisikaTimur,
  119418839: fisika.fisikaTengah,
  119418836: fisika.fisikaBarat,
  203436860: fisika.fisikaSerambi,
  1472520488: fisika.fisikaLimas,
  119418837: sipil.sipilPanjang,
  119418835: sipil.sipilSelatan,
  119414202: sipil.himpunanSipil,
  203436859: sipil.sipilTengah,
  119524766: ligaFilm,
  516113988: paviliunGerbang(-1),
  516113989: paviliunGerbang(1),
  119422838: (t) => labtekA(t),
  119422841: (t) => labtekBC(t, 167.45, -76.2, "B"),
  119422833: (t) => labtekBC(t, 167.2, -38.45, "C"),
  119419851: laut.sbm,
  548325554: laut.labtek14,
  119419852: ftmd.matematika,
  119419847: ftmd.industriTimur,
  632822396: ftmd.ftmd,
  119419845: ftmd.ftmdSelatan,
  119419836: ftmd.labMesin,
  632822393: () => {},
  632822394: ftmd.aulaDirgantara,
  119419842: (t, b) => labtekBiru(t, b, true),
  119419843: (t, b) => labtekBiru(t, b, false),
  119419848: utara.heliks,
  119419840: (t, b) => segiDelapan(t, b, true),
  119419841: (t, b) => segiDelapan(t, b, false),
  297868571: utara.cadl,
  119415594: laut.crimse,
  119423055: (t, b) => timur.labFisika(t, b, true),
  119423057: (t, b) => timur.labFisika(t, b, false),
  119423377: timur.labtekSatu,
  119524763: timur.labStruktur,
  119439453: timur.perpustakaan,
  297868572: timur.cas,
  546475066: (t, b) => timur.crcs(t, b, true),
  297873918: (t, b) => timur.crcs(t, b, false),
  119417572: timur.labtekEmpat,
  119417500: tepi.pertambangan,
  119417571: tepi.perminyakan,
  1145017453: tepi.menaraMuseum,
  203433443: tepi.bscB,
  119424002: timur.kimia,
  119424000: timur.rmmf,
  119424001: timur.hidrolika,
  119424003: timur.gkuTimur,
  297870932: barat.cibe,
  119557709: barat.bscA,
  119419737: barat.gkuBarat,
  119419731: barat.lpkee,
  119423378: (t, b) => campusCenter(t, b, true),
  119423239: (t, b) => campusCenter(t, b, false),
  203438496: pusatInformasi,
  1157785486: amfiteater,
  119422840: gedungLogam,
  119524767: kampusSeni,
  548474102: serambiSoemardja,
  28740801: sabuga,
  119427734: barat.salman,
  119423134: teknikLingkungan,
  119418834: sipil.gudangAir,
  119423058: sipil.rumahPutih,
  297868570: tepi.labDoping,
  632822400: (t, b) => barat.sayapPanjang(t, b, { h: 7.4, naik: 3.6, warna: 0xe4e2da, atap: { b: B.spandek, w: 0x9a9d99, k: 0.55, m: 0.2 }, nama: "TEKNIK TELEKOMUNIKASI" }),
  119419734: (t, b) => barat.sayapPanjang(t, b, { h: 4.2, lantai: 1, naik: 3, atap: { b: B.genteng, w: 0x9a5a40, k: 0.5 } }),
  119524760: kriyaTekstil,
  326681186: (t, b) => barat.sayapPanjang(t, b, { h: 3.4, lantai: 1, naik: 1.5 }),
  548325558: sekretariatUkm,
  231190105: laut.pascasarjana,
  231190106: (t, b) => barat.sayapPanjang(t, b, { h: 3.2, lantai: 1, naik: 1.3, warna: 0x6d7a58, atap: { b: B.genteng, w: 0x8d5a40, k: 0.5 } }),
  203438488: ftmd.industriBarat,
  1472520487: (t, b) => timur.kotakPutih(t, b, { n: 2, atap: "pelana", w: 0xe6e3da }),
  119419921: (t, b) => barat.kantin(t, b, 0xe0d6c0),
  1193303202: (t, b) => barat.kantin(t, b, 0xd9b48a),
  632822390: (t, b) => barat.sayapPanjang(t, b, { h: 3.3, lantai: 1, naik: 0.9, atap: { b: B.seng, w: 0x8f9490, k: 0.6 } }),
  632822398: (t, b) => barat.paviliunTerbuka(t, b, { h: 3, puncak: 3.9, atap: { b: B.spandek, w: 0x2f5f86, k: 0.4 } }),
  632822392: (t, b) => barat.sayapPanjang(t, b, { h: 2.9, lantai: 1, naik: 0.7, warna: 0xc9c2ae, atap: { b: B.seng, w: 0x9a8a78, k: 0.6 } }),
  632822391: (t, b) => barat.sayapPanjang(t, b, { h: 2.9, lantai: 1, naik: 0.6, warna: 0xd2cdbd, atap: { b: B.seng, w: 0x8b8f8a, k: 0.6 } }),
  1505417786: (t, b) => timur.kotakPutih(t, b, { n: 1, H: 3.6, w: 0xf0eee8, nama: "RUANG INSPIRASI ALUMNI", muka: "s", pita: true }),
  1342782845: (t, b) => timur.kotakPutih(t, b, { n: 1, H: 3, w: 0xdedbd0 }),
  1342782846: (t, b) => timur.kotakPutih(t, b, { n: 1, H: 2.7, w: 0xd6d2c6 }),
  1157785487: (t, b) => barat.kantin(t, b, 0xcfc6b2),
  119524765: (t) => jembatanSappk(t),
  648349121: (t) => pilotisGeodesi(t),
  297868569: balaiKomersial,
  119423232: (t) => utara.rumahPompa(t),
  1300659004: (t, b) => barat.paviliunTerbuka(t, b, { h: 2.7, puncak: 3.8 }),
  1300659005: (t, b) => barat.paviliunTerbuka(t, b, { h: 2.9, puncak: 4.4 }),
  1300659006: (t) => utara.kanopiLipat(t),
  459319221: selatan.rumahTeknoPark,
  119449796: selatan.rumahLpik,
  119449795: selatan.innovationPark,
  119446868: selatan.lapi,
  187010396: selatan.salmanNiaga,
  119446867: selatan.mba,
  546475069: selatan.mbaUtara,
  119448895: selatan.villaMerah,
  119440206: selatan.salmanBarat,
  119451755: (t, b) => selatan.sayapGenteng(t, b, selatan.asramaSalman, 0x9a4a34),
  1445456461: (t, b) => selatan.sayapGenteng(t, b, selatan.sayapSalman, 0xa04c34),
  119448264: (t, b) => selatan.sayapGenteng(t, b, selatan.rumahA, 0xa2502f),
  119446869: (t, b) => selatan.sayapGenteng(t, b, selatan.rumahC, 0xa24d30),
  1157785484: tepi.labtek17
}

const sementara: Pembangun = (t, b) => {
  t.di(0, 0)
  t.tembok(b.footprint, -1, b.eave, { b: B.plester, w: 0xe8e4da, k: 0.5 })
  t.kulit.poligon(b.footprint, b.eave, { b: B.dak, w: 0x8c8a85, k: 0.5 })
}

/** Gedung yang dibuat khusus; yang lain digambar bersama kota (kota.ts). */
export const punyaBentuk = (b: Building) => b.id in khusus

/** Tinggi lantai dasar (m dari DATUM) yang terukur dari foto. */
const LANTAI: Readonly<Record<number, number>> = { 119419842: 10.45, 119419843: 9.1, 119419735: 7.4, 119419729: 7.55, 119414691: 7.85, 119422837: 7.5, 548325558: 4.25, 297868569: 2.25, 119414694: 3.25, 119419739: 2.15, 119524766: 2.35, 203436860: 5.95, 119418836: 5.95, 119418838: 5.95, 119418839: 5.95, 1472520488: 5.95, 119422838: 3.75, 119422841: 3.75, 119422833: 3.75, 119524765: 3.75, 648349121: 0.52 }

/** Tinggi lantai dasar gedung: yang terukur, atau sedikit di atas tanah di tengahnya. */
export const lantaiDasar = (b: Building, tanah: number) => LANTAI[b.id] ?? tanah + 0.45

export function bangunGedung(b: Building, alas: number): Tukang {
  const t = new Tukang(alas)
  ;(khusus[b.id] ?? sementara)(t, b)
  return t
}
