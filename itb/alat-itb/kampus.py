#!/usr/bin/env python3
"""Data peta 3D kampus ITB Ganesha dari OpenStreetMap, untuk simulasi kampus (src/kampus).

    python3 alat-itb/kampus.py [referensi/osm/itb.osm]

Menulis src/kampus/data/osm.ts. Satuan meter, sumbu x ke timur dan y ke utara, titik nol di tengah kampus
(LAT0, LON0). Isinya: gedung (tapak, nama, jumlah lantai, jenis), lahan (taman, hutan, air, parkir, lapangan),
jalan dan jalan setapak (untuk digambar dan untuk graf pejalan kaki), sungai, pohon, gerbang dan pintu masuk.
Data peta (c) kontributor OpenStreetMap, ODbL.
"""
import json, math, re, sys, xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OSM = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "referensi/osm/itb.osm"
OUT = ROOT / "src/kampus/data/osm.ts"

LAT0, LON0 = -6.8912, 107.6104
AREA = (-340.0, -380.0, 340.0, 620.0)      # xmin, ymin, xmax, ymax (m)

# Koreksi dari citra udara (ortofoto drone di peta resmi kampus dan Esri World Imagery), dalam meter peta. OSM masih menandai satu gedung yang sudah berdiri
# sebagai "construction", dan beberapa tapak bergeser beberapa meter dari atap yang tampak di citra.
SELESAI = {"1157785484"}                   # tanda bangunannya diabaikan: gedungnya sudah jadi
TAPAK = {
    # Oktagon dan TVST: bujur sangkar miring bersudut pancung, dari ortofoto dan citra satelit
    # amfiteater: tepi selaputnya di ortofoto
    "1157785486": [(-135.2, 86), (-138.5, 85.9), (-141, 84.7), (-143.3, 82.6), (-143.9, 81), (-143.8, 74.5), (-143.2, 73), (-141, 71.2), (-139, 69.9), (-135.2, 69.6), (-134.1, 73), (-134.1, 80)],
    "119419840": [(-41.85, 217.2), (-32.35, 217.2), (-16.8, 232.75), (-16.8, 242.25), (-32.35, 257.8), (-41.85, 257.8), (-57.4, 242.25), (-57.4, 232.75)],
    "119419841": [(-41.95, 166.7), (-32.45, 166.7), (-16.9, 182.25), (-16.9, 191.75), (-32.45, 207.3), (-41.95, 207.3), (-57.5, 191.75), (-57.5, 182.25)],
    "1157785484": [(192, 27.4), (207.6, 27.4), (210.8, 30.6), (210.8, 47), (214.3, 47), (214.3, 76.6), (192, 76.6)],
    # Labtek IX A, B, C, jembatan SAPPK dan balai pilotisnya; di OSM semuanya 2–3,5 m terlalu ke utara atau barat dan B, C
    # tergambar sebagai satu gedung bersudut. Kampus seni, Teknik Lingkungan dan Seni Rupa Tekstil: garis dinding di bawah
    # atap yang tampak di ortofoto
    "119422838": [(79.6, -51.4), (86, -51.4), (86, -47.3), (131.2, -47.3), (131.2, -29.9), (86, -29.9), (86, -27.1), (79.6, -27.1)],
    "119422841": [(140.25, -87.4), (194.65, -87.4), (194.65, -65), (140.25, -65)],
    "119422833": [(140, -49.65), (194.4, -49.65), (194.4, -27.25), (140, -27.25)],
    "119524765": [(80.5, -66), (95.1, -66), (95.1, -51.6), (80.5, -51.6)],
    "648349121": [(176.1, -62.7), (195.4, -62.7), (195.4, -52), (176.1, -52)],
    "119422840": [(90.9, -87.2), (135.4, -85.6), (134.8, -70.4), (90.4, -71.8)],
    "119524767": [(112.2, -131), (137.7, -131), (138.6, -129.6), (142.7, -129.6), (142.7, -145.6), (147.5, -145.2), (152.5, -143.7), (157, -141.2), (161, -137.6), (164, -133.3), (166, -128), (166.6, -122.5), (166.3, -120.3), (163, -120.3), (163, -116),
                  (165, -116), (165, -98.3), (143.3, -98.3), (143.3, -88.2), (112.4, -88.2), (112.4, -91.9), (98, -91.9), (98, -109), (113, -109), (113, -113), (112.2, -113)],
    "548474102": [(109, -146), (135.1, -146), (135.1, -132.6), (129.9, -132.6), (129.9, -142.2), (109, -142.2)],
    "119423134": [(83.2, -12), (96.4, -12), (96.6, -7.4), (152.6, -7.4), (152.6, -17), (162.6, -17), (162.6, -12.3), (187.4, -12.3), (188, 8.4), (153, 7.6), (96, 5.2), (96, 6.4), (82.8, 6.4)],
    "119524760": [(208.9, -19.8), (214.4, -19.8), (214.6, 9.6), (207.9, 9.6)],
    # Fisika: roof lines of the orthophoto less the eaves (frame at -120, -15)
    "119419734": [(-207.8, 31), (-196, 31.3), (-196.3, 44.4), (-208, 44)],
    "297868570": [(138, 34.4), (178.3, 34.4), (178.3, 54.4), (138, 54.4)],
    "119417571": [(194.5, 240.9), (219.3, 241.3), (219.6, 263.2), (189.5, 264), (189, 250.5), (194.5, 250.3)],
    # di selatan Jl. Ganesha: Masjid Salman (garis dindingnya; atapnya melebihi dinding 4,6 m), menara Innovation Park,
    # dan rumah-rumah tua yang denahnya mengikuti atapnya
    "119427734": [(68.6, -278.7), (92.5, -290.8), (104.6, -266.8), (80.7, -254.8)],
    "119449795": [(-155.7, -300.9), (-169.8, -304.1), (-161.3, -341.1), (-147.2, -337.9)],
    "459319221": [(-137, -282.4), (-147.1, -286.6), (-144.6, -292.8), (-150.1, -295), (-147.2, -302), (-141.7, -299.8), (-140.8, -302), (-138.3, -300.9), (-137.1, -304), (-129.6, -301.1)],
    "119449796": [(-103.8, -314.4), (-103.4, -316.3), (-96, -314.7), (-99.4, -298.5), (-106.8, -300.1), (-104.5, -311.1), (-106.1, -311.5), (-111.7, -291.5), (-110.3, -291.1), (-114.5, -278.3), (-117, -279.1), (-118.6, -274.8), (-140.2, -282.7), (-136.6, -292.4), (-133.4, -291.3), (-129.6, -300.8), (-119.6, -296.8), (-113.9, -317.2)],
    "119448895": [(-158.7, -370), (-157.7, -369.7), (-160.1, -359.1), (-163.6, -360.2), (-163.9, -359.1), (-171.6, -361.4), (-170.3, -365.7), (-174.7, -367.1), (-172.7, -373.7), (-174.5, -376.2), (-169.6, -379.8), (-169.2, -379.1), (-168.5, -380.8), (-158.2, -378.2), (-158.6, -377), (-156.4, -376.2)],
    "119451755": [(89.9, -366.3), (130.9, -366.3), (130.9, -355.3), (128.7, -355.3), (128.7, -332.4), (121.5, -332.4), (121.5, -327.4), (100.5, -327.4), (100.5, -337), (119.7, -337), (119.7, -355.3), (98.9, -355.3), (98.9, -327.6), (88.9, -327.6), (88.9, -355.6), (89.9, -355.6)],
    "119448264": [(-74.7, -272.3), (-69.9, -270.5), (-73.1, -262.1), (-77.8, -263.9), (-79.2, -260.2), (-90.5, -264.4), (-83.8, -282.2), (-72.5, -278)],
    # Labtek X (dengan teras segitiga Teknik Kimia), XI (dengan atrium kacanya), Labtek Biru dan dua jembatan di antaranya
    "119419842": [(-69.1, 253.7), (-79.9, 253.7), (-79.9, 270.4), (-126.7, 270.4), (-110.2, 253.7), (-142.4, 253.7), (-142.4, 225.6), (-69.1, 225.6)],
    "119419843": [(-142.3, 199.7), (-142.3, 171.4), (-115.9, 171.4), (-115.9, 154.5), (-102.2, 154.5), (-102.2, 171.4), (-68.1, 171.4), (-68.1, 199.7)],
    "119419848": [(-129.9, 204.2), (-78.1, 204.2), (-78.1, 221.4), (-129.9, 221.4)],
    "1342782845": [(-113.5, 221.4), (-106.5, 221.4), (-106.5, 225.6), (-113.5, 225.6)],
    "1342782846": [(-112.5, 199.7), (-110, 199.7), (-110, 204.2), (-112.5, 204.2)],
    # blok barat laut: CRIMSE dan podiumnya, CADL, SBM, menara putih, Pascasarjana, Matematika, Teknik Industri, FTMD, Lab Mesin
    "119419847": [(-205.5, 258.7), (-163.3, 257.3), (-162, 275), (-204.5, 276.5)],
    "203438488": [(-229.7, 265.3), (-206, 264.5), (-205, 282.5), (-229, 283.5)],
    "119415594": [(-60.3, 288.7), (-19.3, 288.7), (-19.3, 357), (-22.5, 357.3), (-22.5, 364.6), (-26.6, 365.5), (-67.2, 365.5), (-67.2, 358.4), (-65.6, 358.4), (-65.6, 347.3), (-60.3, 347.3)],
    "297868571": [(-110.4, 346.8), (-109.8, 288.4), (-78.3, 288.5), (-78.3, 347.6)],
    "119419851": [(-207.5, 335.4), (-127.2, 334.6), (-127.2, 348.2), (-144.3, 348.2), (-152.2, 350), (-207.5, 350)],
    "548325554": [(-227.7, 314.6), (-212.5, 316.3), (-212.5, 314.8), (-191.6, 314), (-163.6, 314), (-163.6, 326.8), (-165, 328.3), (-200.2, 328.3), (-203.3, 327.8), (-228.6, 332.2)],
    "231190105": [(-160.6, 316.9), (-134.6, 316.9), (-134.6, 330.6), (-160.6, 330.6)],
    "119419852": [(-222.6, 289.1), (-150.4, 286.8), (-149.8, 303.3), (-222.3, 305.7)],
    "632822396": [(-233, 228.8), (-159.3, 226.8), (-159, 243), (-170.7, 243.3), (-170.9, 253.3), (-232.5, 255)],
    "119419836": [(-233.5, 181), (-159.5, 178.5), (-158.8, 221.5), (-232.5, 223.8)],
    "119419845": [(-234.5, 126.2), (-189.5, 126), (-179.8, 123.5), (-163.5, 122.5), (-163.2, 151.5), (-179.2, 151.8), (-179.2, 143.8), (-189.5, 142.3), (-234.5, 142)],
    # Labtek V, VI, VII, VIII: sama besar, 106,6 × 28,66 m di tepi teritis (17 × 4 bentang enam meter); ujung barat Labtek VIII
    # di OSM kependekan 5,6 m. Letaknya diukur dari kemiringan citra satelit yang dipecahkan dari foto (0,26 m ke barat dan
    # 0,53 m ke selatan tiap meter tinggi) dan dari ortofoto; Labtek V dan VI terputar 1,2–1,3°, VII dan VIII lurus
    "119419735": [(-118.93, 51.64), (-12.36, 53.91), (-12.97, 82.56), (-119.54, 80.29)],
    "119419729": [(-126.31, 99.87), (-19.74, 102.27), (-20.39, 130.93), (-126.96, 128.53)],
    "119414691": [(12.66, 102.52), (119.26, 102.62), (119.24, 131.28), (12.64, 131.18)],
    "119422837": [(6.76, 54.12), (113.36, 54.22), (113.34, 82.88), (6.74, 82.78)],
    # rumah pompa dan kanopi lipat di samping menara air
    "119423232": [(43.6, 377.3), (57.4, 377.3), (57.4, 383.9), (43.6, 383.9)],
    "1300659006": [(43, 388.6), (46.4, 384.7), (58.4, 384.9), (55.6, 394.2), (46.3, 391)],
    "119446869": [(-60.2, -360.6), (-61, -352.1), (-74, -353.2), (-71.8, -377.1), (-58.8, -376), (-59.4, -369.9), (-55.7, -369.6), (-56.5, -360.2)],
}
# Alun-alun selatan: kedua Campus Center dan Information Center dalam bingkai (u, v) yang berpusat di Information Center dan
# miring 0,029 rad terhadap peta; angkanya sama dengan src/kampus/nyata/alun.ts
alun = lambda u, v: (round(-1.9 + u * math.cos(0.029) - v * math.sin(0.029), 2), round(-7.1 + u * math.sin(0.029) + v * math.cos(0.029), 2))
TAPAK["119423378"] = [alun(u, v) for u, v in ((-67.4, -10.3), (-14.4, -10.3), (-14.4, 10.3), (-67.4, 10.3))]
TAPAK["119423239"] = [alun(u, v) for u, v in ((14.4, -10.3), (67.4, -10.3), (67.4, 10.3), (14.4, 10.3))]
TAPAK["203438496"] = [alun(6.85 * math.cos(math.pi * i / 12), 6.85 * math.sin(math.pi * i / 12)) for i in range(24)]
# Kedua paviliun di belakang gerbang selatan: dinding dan ruang tambahannya dalam bingkai poros (U dari sumbu, y dari
# bubungannya di y peta -176,5), saling cermin; angkanya sama dengan src/kampus/nyata/gedung/paviliun-gerbang.ts
paviliun = lambda s: [(round(-2.1 + 0.029 * 176.5 + s * u * math.cos(0.029) - y * math.sin(0.029), 2), round(-176.5 + s * u * math.sin(0.029) + y * math.cos(0.029), 2)) for u, y in ((16.6, -3.4), (21.3, -3.4), (21.3, -2.35), (22.6, -2.35), (25.6, -6.45), (28.6, -2.35), (44.7, -2.35), (44.7, 7.4), (21.3, 7.4), (21.3, 5.2), (16.6, 5.2))][::s]
def fisika(*p): return [(round(-120 + u * math.cos(.028) - v * math.sin(.028), 2), round(-15 + u * math.sin(.028) + v * math.cos(.028), 2)) for u, v in p]
TAPAK["119418836"] = fisika((-37.3, -25.2), (-25.8, -25.2), (-25.8, 2.9), (22.2, 2.9), (22.2, 13.3), (-25.8, 13.3), (-25.8, 28.2), (-37.3, 28.2))  # kept to two plain wings, which the ink map roofs
TAPAK["119418838"] = fisika((26.3, -26), (33.5, -26), (33.5, 13.8), (26.3, 13.8))
TAPAK["119418839"] = fisika((-17.5, -23), (18, -23), (18, -16), (-17.5, -16))
TAPAK["1472520488"] = fisika((-14.5, -11.2), (-4.7, -11.2), (-4.7, -1.3), (-14.5, -1.3))
TAPAK["203436860"] = fisika((-60.9, -13), (-41.2, -13), (-41.2, 15.8), (-37.4, 15.8), (-37.4, 24), (-50.4, 24), (-50.4, 17.45), (-56.6, 11.4), (-60.9, 11.4))
def putar(cx, cy, u0, u1, v0, v1, a=.028): return [(round(cx + u * math.cos(a) - v * math.sin(a), 2), round(cy + u * math.sin(a) + v * math.cos(a), 2)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
# Teknik Sipil: walls inside the roof lines of the orthophoto
TAPAK["203436859"] = putar(-163.2, -63.2, -17.2, 17.2, -4.1, 5.4)
TAPAK["119418837"] = putar(-117.3, -84.6, -35, 33.4, -4.9, 5.8)
TAPAK["119414202"] = putar(-166.3, -86.4, -12.2, 13.9, -5.2, 6.1)
TAPAK["119418835"] = putar(-125.8, -109, -43.6, 43.6, -5.6, 6.4)
TAPAK["119418834"] = putar(-118.8, -57.4, -24.6, 24.6, -6.1, 6.1)
TAPAK["119423058"] = putar(-88.6, -56.6, -3.6, 3.4, -5.8, 3.2)
TAPAK["516113988"], TAPAK["516113989"] = paviliun(-1), paviliun(1)
# Sekretariat UKM Kesenian dari foto lapangan yang kameranya sudah dipecahkan; di OSM gedungnya terlalu ke utara dan terlalu
# pendek. Balai ATM dan kantin di samping Aula Timur: garis atapnya menurut ortofoto.
TAPAK["548325558"] = [(-66.5, -71.0), (-55.35, -70.7), (-56.55, -24.0), (-67.65, -24.3)]
TAPAK["297868569"] = [(13.2, -126.2), (28.3, -126.2), (28.3, -103.4), (52.3, -103.3), (52.3, -87.3), (13, -87.3)]
# Aula Barat dan Aula Timur: tepi lantai serambinya, dalam bingkai yang miring 0,028 rad; angkanya sama dengan
# src/kampus/nyata/gedung/aula.ts
serambi = lambda cx, cy, p: [(round(cx + u * math.cos(0.028) - v * math.sin(0.028), 2), round(cy + u * math.sin(0.028) + v * math.cos(0.028), 2)) for u, v in p]
TAPAK["119414694"] = serambi(-65.85, -136.35, ((-22.1, -19), (22.1, -19), (22.1, -7.55), (32.15, -7.55), (32.15, 7.5), (21.35, 7.5), (21.35, 12.25), (17.65, 12.25), (17.65, 19.05), (-17.65, 19.05), (-17.65, 12.35), (-21.15, 12.35), (-21.15, 7.65), (-32.05, 7.65), (-32.05, -7.65), (-22.1, -7.65)))
TAPAK["119419739"] = serambi(69.16, -133.1, ((-23.7, -19), (23.6, -19), (23.6, -10.95), (38.1, -10.95), (38.1, 11.45), (22.65, 11.45), (22.65, 13.95), (17.75, 13.95), (17.75, 19.1), (-17.75, 19.1), (-17.75, 12.35), (-22.35, 12.35), (-22.35, 7.8), (-32.25, 7.8), (-32.25, -7.55), (-23.7, -7.55)))
# Bioskop Kampus (LFM): tepi lantai serambinya, angkanya sama dengan src/kampus/nyata/gedung/liga-film.ts
TAPAK["119524766"] = serambi(65.2, -91.9, ((-11.35, -9.95), (12.25, -9.95), (12.25, 9.05), (-11.35, 9.05)))
# Nama menurut peta resmi kampus (itb.ac.id/files/map-itb-ganesha.pdf, 2017) dan berita peresmiannya; di OSM belum ada
# atau tertukar.
NAMA = {
    "1157785484": "Labtek XVII Dato' Dr. Low Tuck Kwong",
    "548325554": "Labtek XIV Freeport Indonesia Business Research Center",
    "1145017453": "Gedung Riset dan Museum Energi dan Mineral",
    "119448264": "Rumah C", "119446869": "Rumah B", "119448895": "Villa Merah",
}
GESER = {                                   # simpul jalan yang tergusur oleh koreksi di atas
    # Jalan E dan ujung barat Jalan V: garis tengah menurut ortofoto
    # Jalan I di timur dan tenggara, Jalan VI, dan simpang di depan GKU Timur: garis tengah menurut ortofoto dan foto drone
    "2035856545": (1.8, -0.2), "10783844144": (0, 0.7), "5297290649": (-0.8, -3.9), "7716865107": (-1.2, 0.2), "2035858667": (0.4, 0.4), "10783844153": (0.3, -1.2), "6439080142": (-1.6, -2.7), "9713188770": (4.5, 0.3),
    "2035858634": (3.5, 0.8), "7716865105": (3.2, 1.4), "7716865106": (3.2, -0.2), "2035858642": (3.7, -1), "3443083942": (-0.4, -3.3), "3443083948": (-0.4, 0.2), "2035858657": (0, 1.1), "10694192830": (0, 1.6),
    "10783844152": (0, -1.6), "5108757423": (0.2, -1.9), "10694192839": (3, -10.4), "10694192840": (4, -7.2), "10694192841": (3.9, -2.4), "10694192842": (2.2, 0), "10694192843": (2.2, 0),
    "9713140155": (1.6, 0), "9713140154": (2.6, 0), "10570263338": (2.9, 0), "5234549626": (1.9, 0), "5234549628": (0.5, 0), "5219191194": (-2, -0.6), "5219191193": (-0.8, 0.6), "12423678722": (0, 2.2), "5234549627": (0, 1.8),
    "2035861497": (0, 1.6), "5297290699": (0, 1.7), "5297290698": (0, 1.3), "3017751562": (0, 1.3), "5219191195": (0, 0.8), "12423678720": (0, 4.2), "12423678721": (0, 3), "11076709355": (0, 0.2),
    "5463596628": (-3.4, 0), "5463596625": (-3.4, 0), "5463596627": (-3.2, 0),
    "12423678738": (-4.1, 0), "12423678739": (-4.1, 0), "10783844149": (-4.1, 0),
    # jalan setapak miring di barat Aula Barat (citra 2024), dan lintasan di serambi serta selasar kedua Aula (ortofoto)
    "10570263343": (2.2, 0.4), "13098131017": (2.4, 0.6), "10570263344": (2.1, -0.6), "13098131010": (2.1, -2), "11598328872": (-2.3, -1.8), "11107825882": (-1.5, 0.5), "11107825879": (0, 0.9),
    "11107825878": (-1.3, -1.6), "11107825877": (2, -0.6), "11107825875": (6.6, -0.5), "11107825876": (6.3, -2.1), "10767181827": (-0.4, 1.8),
    # Jalan Tamansari di depan gerbang utara, jalur di timur plaza kipas dan jalan setapaknya: garis tengah menurut ortofoto
    "2039114947": (-2.9, 1.7), "1666129646": (-2.6, 5.9), "3017751560": (-0, 6.9), "3530181074": (-0, 6.1), "9797774767": (0, 5.8), "10737759970": (0, 3.6), "2035861501": (-1.7, 1.9), "29359327": (0, 2.5), "2035861499": (0, 2), "10570263347": (0.6, 1.9), "13027307044": (0, 1.8), "11076709259": (-3.5, 0.1), "10151612732": (-3.8, 0.1), "2035858644": (-2.8, 0.1), "11076709274": (-3.5, 0.1), "11076709277": (-4.6, 0.1), "11076709286": (-4.6, 0.2), "11076709295": (-4.6, 0.1), "12047128155": (-4.6, -1.2), "11076709279": (-4.5, 0.2), "12047128156": (0.5, -0.4), "12047128157": (-0.3, -1), "12047128158": (-0.2, -0.4), "12047128159": (0.6, -1.2), "12047128160": (1.4, -0.9), "12047128161": (3.5, 0.2)}

t = ET.parse(OSM).getroot()
nodes, node_tags = {}, {}
for n in t.iter("node"):
    lat, lon = float(n.get("lat")), float(n.get("lon"))
    nodes[n.get("id")] = ((lon - LON0) * 111320 * math.cos(math.radians(LAT0)), (lat - LAT0) * 110540)
    tg = {x.get("k"): x.get("v") for x in n.iter("tag")}
    if tg: node_tags[n.get("id")] = tg
for i, (dx, dy) in GESER.items(): nodes[i] = (nodes[i][0] + dx, nodes[i][1] + dy)
ways = []
for w in t.iter("way"):
    tg = {x.get("k"): x.get("v") for x in w.iter("tag")}
    refs = [x.get("ref") for x in w.iter("nd") if x.get("ref") in nodes]
    if len(refs) >= 2: ways.append((w.get("id"), tg, refs))

def inside(p, margin=0.0):
    return AREA[0] - margin <= p[0] <= AREA[2] + margin and AREA[1] - margin <= p[1] <= AREA[3] + margin
def r1(v): return round(v, 1)
def pts(refs): return [nodes[r] for r in refs]
def closed(refs): return len(refs) >= 4 and refs[0] == refs[-1]
def area_of(p):
    return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2
def centroid(p):
    return (sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p))
def pip(x, y, poly):
    c = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def ring(refs):
    """A closed way as a counter-clockwise ring without its repeated last point."""
    p = pts(refs[:-1])
    return p if area_of(p) > 0 else p[::-1]

# the campus boundary (the ITB polygon)
campus = next(ring(refs) for _, tg, refs in ways if tg.get("name") == "Institut Teknologi Bandung" and closed(refs))

def kind_of(tg, name, on_campus):
    b, a = tg.get("building", ""), tg.get("amenity", "")
    n = name.lower()
    if re.search(r"^labtek", n) and not re.search(r"kantin", n): return "kuliah"
    if re.search(r"masjid|mus(h)?[oa]ll?a|surau", n) or a == "place_of_worship" or b == "mosque": return "masjid"
    if re.search(r"perpustakaan|library", n) or a == "library": return "perpustakaan"
    if re.search(r"kantin|food|cafe|kafe|warung|resto|kopi|coffee|makan", n) or a in ("restaurant", "cafe", "fast_food", "food_court"): return "kantin"
    if re.search(r"sasana|sabuga|aula|auditorium|gedung serba guna|gsg|balai", n): return "aula"
    if re.search(r"rektorat|direktorat|kantor|sekretariat|sekre|biro|lppm|wakil rektor|majelis", n) or b == "office": return "kantor"
    if re.search(r"gelanggang|gor\b|olahraga|sport|kolam renang|kolam pemula|lapangan", n) or tg.get("leisure") == "sports_centre": return "olahraga"
    if re.search(r"asrama|kost|kos\b|dorm", n) or b == "dormitory": return "asrama"
    if re.search(r"bank|atm", n) or a in ("bank", "atm") or b == "bank": return "bank"
    if re.search(r"klinik|rumah sakit|puskesmas|poliklinik", n) or a in ("clinic", "hospital", "doctors") or b == "hospital": return "klinik"
    if re.search(r"labtek|gku|oktagon|tvst|kuliah|laborator|lab\b|cas\b|crcs|cibe|annex|teknik|prodi|fakultas|sekolah|fmipa|fitb|ftsl|fti|fsrd|sbm|sith|sf\b|ftmd|fttm|stei|ftmd|program studi|pusat|gedung|comlabs|pau\b", n) or b in ("university", "school", "college"):
        return "kuliah" if on_campus or b in ("university", "college") else "sekolah"
    if b in ("house", "residential", "apartments", "detached", "terrace", "semidetached_house", "dormitory"): return "rumah"
    if b in ("retail", "commercial", "shop", "kiosk") or tg.get("shop"): return "toko"
    if on_campus: return "kampus"
    return "rumah" if b in ("yes", "") else "lain"

buildings = []
for wid, tg, refs in ways:
    if "building" not in tg or not closed(refs) or wid not in SELESAI and tg.get("building") in ("roof", "construction", "ruins"): continue
    p = [tuple(map(float, q)) for q in TAPAK[wid]] if wid in TAPAK else ring(refs)
    c = centroid(p)
    if not inside(c) or abs(area_of(p)) < 6: continue
    name = NAMA.get(wid, tg.get("name", ""))
    on = pip(c[0], c[1], campus) or bool(re.search(r"ITB|Sasana Budaya Ganesha|Salman", name))
    lv = tg.get("building:levels")
    try: levels = max(1, min(20, int(float(lv)))) if lv else 0
    except ValueError: levels = 0
    h = tg.get("height")
    try: height = float(re.sub(r"[^0-9.]", "", h)) if h else 0
    except ValueError: height = 0
    b = {"id": int(wid), "k": kind_of(tg, name, on), "c": 1 if on else 0, "p": [[r1(x), r1(y)] for x, y in p]}
    if name: b["n"] = name
    if levels: b["l"] = levels
    if height: b["h"] = round(height, 1)
    if tg.get("roof:shape"): b["r"] = tg["roof:shape"]
    if tg.get("amenity"): b["a"] = tg["amenity"]
    buildings.append(b)

# land: parks and lawns, woods, water, parking, pitches (polygons, clipped to those touching the area)
def land_kind(tg):
    if tg.get("natural") == "water" or tg.get("water") or tg.get("landuse") in ("reservoir", "basin") or tg.get("amenity") == "fountain": return "air"
    if tg.get("landuse") == "forest" or tg.get("natural") in ("wood", "scrub"): return "hutan"
    if tg.get("leisure") in ("pitch", "track", "stadium"): return "lapangan"
    if tg.get("leisure") in ("park", "garden", "playground") or tg.get("landuse") in ("grass", "greenfield", "meadow", "village_green", "recreation_ground", "cemetery") or tg.get("natural") == "grassland": return "taman"
    if tg.get("amenity") == "parking" or tg.get("landuse") == "garages": return "parkir"
    if tg.get("landuse") == "construction": return "proyek"
    return None
areas = []
for wid, tg, refs in ways:
    if not closed(refs) or "building" in tg: continue
    k = land_kind(tg)
    if not k: continue
    p = ring(refs)
    if not any(inside(q, 50) for q in p): continue
    a = {"id": int(wid), "k": k, "p": [[r1(x), r1(y)] for x, y in p]}
    if tg.get("name"): a["n"] = tg["name"]
    areas.append(a)

# Garis tengah jalan yang di OSM meleset dari ortofoto: x, y, dan simpul OSM-nya kalau ada (yang lain mendapat nomor negatif).
JALAN = {
    "4936385": [(-13.2, -223.8, 32524043), (-25.6, -230.5, 11107827219), (-32.4, -240.4), (-39.4, -250.6, 9769687257), (-39.8, -258), (-40.8, -265), (-41.8, -276), (-43, -290), (-43.7, -302.5, 9758543536), (-43.9, -309.8, 9769687259),
                (-43.8, -317.7, 9758543535), (-43.2, -327), (-41.2, -338), (-36.8, -352), (-32, -366), (-28.2, -380), (-27.9, -390), (-23.4, -397.9, 9769687258)],
    "541764566": [(-57.6, -229.4, 9769687256), (-54.8, -234.6, 11107827222), (-49.6, -242), (-44.4, -247.4), (-39.4, -250.6, 9769687257)],
}

# roads and footpaths: for drawing, and the walkers' graph
WIDTH = {"primary": 12, "primary_link": 8, "secondary": 10, "tertiary": 8, "residential": 6, "unclassified": 6,
         "living_street": 4, "service": 4.5, "pedestrian": 4, "footway": 2.5, "path": 2, "steps": 2.5, "corridor": 2.5,
         "cycleway": 2, "track": 3}
# jalan setapak yang di citra jauh lebih sempit daripada lazimnya
SEMPIT = {"1133776272": 1.1, "525080399": 1.3, "1424979069": 1.2}
roads = []
for wid, tg, refs in ways:
    hw = tg.get("highway")
    if hw not in WIDTH or tg.get("area") == "yes": continue
    p = pts(refs)
    if not any(inside(q, 30) for q in p): continue
    w = WIDTH[hw]
    if tg.get("width"):
        try: w = float(re.sub(r"[^0-9.]", "", tg["width"]))
        except ValueError: pass
    road = {"id": int(wid), "k": hw, "w": SEMPIT.get(wid, w), "p": [[r1(x), r1(y)] for x, y in p], "q": [int(r) for r in refs]}
    if wid in JALAN:
        road["p"] = [[q[0], q[1]] for q in JALAN[wid]]; road["q"] = [q[2] if len(q) > 2 else -(int(wid) * 100 + i) for i, q in enumerate(JALAN[wid])]
    if tg.get("name"): road["n"] = tg["name"]
    if tg.get("covered") == "yes" or hw == "corridor": road["c"] = 1
    roads.append(road)
# Boulevard ITB: the main axis from the gate on Jl. Ganesha north to the Campus Center (a footpath OSM leaves unnamed)
for r in roads:
    xs = [q[0] for q in r["p"]]
    if r["k"] in ("footway", "pedestrian") and max(abs(x) for x in xs) < 8 and not r.get("n"): r["n"] = "Boulevard ITB"

rivers = []
for wid, tg, refs in ways:
    if tg.get("waterway") in ("river", "stream", "canal"):
        p = pts(refs)
        if any(inside(q, 30) for q in p):
            rivers.append({"n": tg.get("name", ""), "w": 14 if tg["waterway"] == "river" else 3, "p": [[r1(x), r1(y)] for x, y in p]})

trees = [[r1(nodes[i][0]), r1(nodes[i][1])] for i, tg in node_tags.items() if tg.get("natural") == "tree" and inside(nodes[i])]
gates = []
for i, tg in node_tags.items():
    if not inside(nodes[i]): continue
    if tg.get("barrier") in ("gate", "lift_gate", "entrance") or tg.get("entrance") in ("main", "yes", "service") and tg.get("name"):
        g = {"x": r1(nodes[i][0]), "y": r1(nodes[i][1]), "q": int(i), "k": tg.get("barrier") or "entrance"}
        if tg.get("name"): g["n"] = tg["name"]
        gates.append(g)
entrances = [{"x": r1(nodes[i][0]), "y": r1(nodes[i][1]), "q": int(i)} for i, tg in node_tags.items() if "entrance" in tg and inside(nodes[i])]

data = {
    "origin": {"lat": LAT0, "lon": LON0}, "area": list(AREA),
    "campus": [[r1(x), r1(y)] for x, y in campus],
    "buildings": buildings, "areas": areas, "roads": roads, "rivers": rivers, "trees": trees, "gates": gates, "entrances": entrances,
}
OUT.parent.mkdir(parents=True, exist_ok=True)
text = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
OUT.write_text(f"""/**
 * Kampus ITB Ganesha dan sekitarnya dari OpenStreetMap (c) kontributor OpenStreetMap, ODbL.
 * Dibuat oleh `alat-itb/kampus.py`: jangan diedit tangan, jalankan ulang skripnya.
 * Satuan meter; x ke timur, y ke utara; titik nol di tengah kampus.
 */
import type {{ OsmCampus }} from "../types.ts"

export const OSM_CAMPUS: OsmCampus = JSON.parse({json.dumps(text, ensure_ascii=False)})
""")
from collections import Counter
print("gedung", len(buildings), Counter(b["k"] for b in buildings).most_common(), "kampus", sum(b["c"] for b in buildings))
print("lahan", len(areas), Counter(a["k"] for a in areas).most_common(), "jalan", len(roads), "sungai", len(rivers),
      "pohon", len(trees), "gerbang", len(gates), "pintu", len(entrances), "->", OUT, round(OUT.stat().st_size / 1024), "KiB")
