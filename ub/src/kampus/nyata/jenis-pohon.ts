/** Jenis-jenis pohon di kampus dan kotanya, dan purwarupa yang ditumbuhkan untuk tiap jenis. */
import type { Mentah } from "./jaring.ts"
import { B } from "./lapis.ts"
import { MENARA, MENARA_LANCIP, araukaria, bambu, cook, jamuju, juniper, kamboja, kambojaTua, lebat, palem, pisang, sawit, semak, tusam, type Purwa } from "./tumbuh.ts"

const kasar = { b: B.kulitkasar, w: 0x655a4d, k: 0.4 }, halus = { b: B.kulithalus, w: 0x857c6e, k: 0.5 }, pucat = { b: B.kulithalus, w: 0x918778, k: 0.6 }, tua = { b: B.kulitkasar, w: 0x73695c, k: 0.5 }

/** Purwarupa tiap jenis pohon. */
const KAYA = { cabang: 4.6, dasar: 5, bentuk: "bulat", gumpal: 27, kartu: 2700, s: 0.56, daun: [["gantung", 1]], warna: [0x4b6d2c, 0x567933, 0x406026, 0x66893a], kulit: { b: B.kulitkelupas, w: 0xdfccb6, k: 0.16 } } as const
const PURWA: Record<string, ReadonlyArray<() => Purwa>> = {
  rindang: [
    () => lebat(101, { H: 18, R: 6.4, cabang: 4.6, dasar: 5.4, batang: 0.3, condong: 0.5, bentuk: "kubah", gumpal: 14, kartu: 1500, s: 0.55, daun: [["lebar", 0.75], ["lonjong", 0.25]], warna: [0x4b6a32, 0x557539, 0x42602c], kulit: kasar }),
    () => lebat(102, { H: 16, R: 7.8, cabang: 3.8, dasar: 4.6, batang: 0.36, condong: 0.9, bentuk: "kubah", gumpal: 17, kartu: 1700, s: 0.56, daun: [["lonjong", 0.8], ["majemuk", 0.2]], warna: [0x567a36, 0x628440, 0x4c6d31], kulit: halus }),
    () => lebat(103, { H: 20, R: 5.4, cabang: 5.2, dasar: 5.2, batang: 0.29, condong: 0.4, bentuk: "lonjong", gumpal: 15, kartu: 1500, s: 0.52, daun: [["lebar", 1]], warna: [0x3f5c2c, 0x486734, 0x395428], kulit: kasar }),
    () => lebat(104, { H: 15, R: 8.2, cabang: 2.8, dasar: 3.0, batang: 0.55, condong: 0.6, bentuk: "bulat", gumpal: 20, kartu: 1900, s: 0.55, daun: [["lonjong", 0.5], ["lebar", 0.5]], warna: [0x44632f, 0x4d6e36, 0x3b572a], kulit: halus, akar: 1.3 }),
    () => lebat(105, { H: 17, R: 6.0, cabang: 5.6, dasar: 6.4, batang: 0.27, condong: 1.1, bentuk: "kubah", gumpal: 10, kartu: 1250, s: 0.58, daun: [["hati", 0.7], ["lonjong", 0.3]], warna: [0x5c7f35, 0x68893d, 0x51732f], kulit: halus }),
    // a big tree with fresh yellow-green leaves, like the one north of the western gate pavilion
    () => lebat(106, { H: 21, R: 6.8, cabang: 4.8, dasar: 5.6, batang: 0.36, condong: 0.7, bentuk: "kubah", gumpal: 21, kartu: 2300, s: 0.5, daun: [["lonjong", 0.6], ["hati", 0.4]], warna: [0x86a540, 0x97b44d, 0x718f36, 0x7d9b3c], kulit: kasar })
  ],
  raksasa: [
    () => lebat(111, { H: 24, R: 8.4, cabang: 9.5, dasar: 11.5, batang: 0.46, condong: 0.7, bentuk: "kubah", gumpal: 17, kartu: 2000, s: 0.59, daun: [["lebar", 0.6], ["lonjong", 0.4]], warna: [0x4a6931, 0x547438, 0x415f2b], kulit: pucat, akar: 1.2 }),
    () => lebat(112, { H: 23, R: 7.8, cabang: 8.2, dasar: 10.2, batang: 0.42, condong: 0.9, bentuk: "kubah", gumpal: 15, kartu: 1800, s: 0.58, daun: [["lonjong", 0.8], ["lebar", 0.2]], warna: [0x527336, 0x5c7e3d, 0x486a30], kulit: pucat, akar: 1.0 })
  ],
  // the old trees of the Boulevard: thick ribbed trunks that fork low, dense dark crowns taller than they are wide
  kenari: [
    () => lebat(211, { H: 20, R: 7.6, cabang: 3.4, dasar: 4.6, batang: 0.5, condong: 1.0, bentuk: "bulat", gumpal: 27, kartu: 2600, s: 0.53, daun: [["lebar", 0.6], ["lonjong", 0.4]], warna: [0x3f5b2b, 0x496834, 0x385126], kulit: tua, akar: 1.3 }),
    () => lebat(212, { H: 18.5, R: 7.9, cabang: 2.5, dasar: 4.2, batang: 0.46, condong: 0.5, bentuk: "bulat", gumpal: 26, kartu: 2500, s: 0.54, daun: [["lonjong", 0.7], ["lebar", 0.3]], warna: [0x4a6a31, 0x547638, 0x42602b], kulit: tua, akar: 1.1, rumpun: 2 }),
    () => lebat(213, { H: 21.5, R: 7.0, cabang: 4.4, dasar: 5.2, batang: 0.48, condong: 1.3, bentuk: "bulat", gumpal: 25, kartu: 2400, s: 0.52, daun: [["lebar", 0.8], ["hati", 0.2]], warna: [0x446330, 0x4f7039, 0x3c5829], kulit: tua, akar: 1.5 }),
    // the one at the corner of the basketball court, measured in the photograph taken beside it: a smooth trunk that parts below
    // two metres into a stem in the middle, a stout one with a burr on the west and a third leaning east
    () => lebat(214, { H: 18.5, R: 6.8, cabang: 4.4, dasar: 4.8, batang: 0.34, bentuk: "bulat", gumpal: 25, kartu: 2500, s: 0.53, daun: [["lonjong", 0.55], ["gantung", 0.45]], warna: [0x43632c, 0x507336, 0x385425, 0x5e8240], kulit: { b: B.kulithalus, w: 0x8d8068, k: 0.3 }, pokok: {
      sumbu: [[0, 0, -0.5, 0.56], [0, 0, -0.06, 0.48], [0, 0, 0.1, 0.42], [0, 0, 0.32, 0.37], [0.03, 0, 0.7, 0.33], [0.045, 0, 1.04, 0.32], [0.03, 0, 1.22, 0.335], [0, 0, 1.45, 0.35], [-0.04, 0, 1.68, 0.365], [-0.08, 0, 1.89, 0.33], [-0.11, 0, 2.11, 0.215], [-0.135, 0, 2.34, 0.155], [-0.11, 0, 2.63, 0.15], [-0.1, 0, 2.93, 0.15], [-0.06, 0, 3.22, 0.148], [-0.02, 0, 3.5, 0.156], [0.02, 0, 3.8, 0.15], [0.05, 0, 4.4, 0.145], [0.12, 0.05, 5.4, 0.14]],
      benjol: [[0.06, 0.5, 0.34, 0.42, 0.24], [0.05, 1.9, 0.3, 0.4, 0.2], [0.08, 3.3, 0.36, 0.45, 0.26], [0.05, 4.6, 0.3, 0.38, 0.2], [0.06, 5.6, 0.34, 0.4, 0.22], [1.75, 3.2, 0.3, 0.5, 0.06]], tajuk: [-0.4, 0], arah: 0,
      juntai: [[-2.6, -1.2, 5.2, 1.6, 1], [2.2, 1.4, 5.4, 1.7, 1], [0.6, -2.7, 5.3, 1.6, 0.95], [-1.4, 2.4, 5.6, 1.6, 0.9]],
      dahan: [[7, 0.225, [[-0.3, -0.01, 1.86], [-0.42, -0.02, 2.1], [-0.52, -0.02, 2.36], [-0.63, -0.025, 2.56], [-0.585, -0.025, 2.74], [-0.59, -0.025, 2.9], [-0.64, -0.025, 3.1], [-0.7, -0.03, 3.4], [-0.8, -0.05, 3.9], [-1.05, -0.2, 4.7], [-1.6, -0.55, 5.8], [-2.3, -1, 7.2]]], [7, 0.2, [[0.24, 0, 1.88], [0.3, 0, 2.12], [0.32, 0, 2.6], [0.39, 0.01, 2.88], [0.45, 0.02, 3.2], [0.55, 0.06, 3.8], [0.8, 0.25, 4.8], [1.4, 0.7, 6.4]]], [17, 0.11, [[0.12, 0.35, 5], [0.2, 0.9, 6.1], [0.1, 1.6, 7.6]]], [18, 0.12, [[0.15, 0, 6.4], [0, -0.2, 7.9], [0.1, -0.3, 9.6]]], [16, 0.095, [[-0.05, -0.4, 4.5], [-0.2, -1.2, 5.6], [-0.3, -2.2, 6.9]]]]
    } })
  ],
  // broad glossy leaves in rosettes on a low spreading crown: the trees on the terrace west of the courts
  lebardaun: [
    () => lebat(271, { H: 12.8, R: 7.2, cabang: 2, dasar: 0.8, batang: 0.25, condong: 1.1, bentuk: "bulat", gumpal: 34, kartu: 2500, s: 0.66, daun: [["lebar", 1]], warna: [0x76923a, 0x8aa645, 0x5f7f31, 0xa0b653], kulit: { b: B.kulithalus, w: 0x5d5347, k: 0.5 } }),
    () => lebat(272, { H: 15, R: 7, cabang: 2.6, dasar: 1.1, batang: 0.25, condong: 1.7, bentuk: "bulat", gumpal: 34, kartu: 2500, s: 0.66, daun: [["lebar", 1]], warna: [0x71893a, 0x839c42, 0x5b7730, 0x98ad50], kulit: { b: B.kulithalus, w: 0x5d5347, k: 0.5 } })
  ],
  // the two old trees in the planters of the southern plaza: grey bark that flakes, a swollen trunk, large drooping leaves
  // (their trunks are measured in the photographs of both Campus Centers: x east, y north from the foot, heights over the planter)
  kaya: [
    () => lebat(221, { ...KAYA, H: 19.5, R: 7, batang: 0.3, pokok: {
      sumbu: [[0, 0, -0.5, 0.6], [0, 0, -0.1, 0.5], [0, 0, 0.12, 0.415], [0, 0, 0.4, 0.365], [0, -0.03, 0.81, 0.39], [0, -0.11, 1.22, 0.43], [0, -0.14, 1.52, 0.435], [0, -0.15, 1.77, 0.385], [0, -0.17, 1.99, 0.305], [0, -0.2, 2.27, 0.283], [0, -0.22, 2.52, 0.285], [0, -0.21, 2.75, 0.315], [0, -0.15, 3.02, 0.29], [0, -0.095, 3.37, 0.27], [0, -0.057, 3.67, 0.275], [0, -0.05, 3.92, 0.295], [0, -0.03, 4.17, 0.32]],
      benjol: [[1.73, -2.05, 0.4, 0.75, 0.34], [0.5, 1.45, 0.34, 0.42, 0.17], [-0.05, -1.75, 0.3, 0.4, 0.2]], tajuk: [-0.7, 0.15], arah: 0.029,
      juntai: [[0.3, 4, 5.7, 1.5, 0.9], [-0.8, 2.9, 5.6, 1.6, 0.9], [1.35, -0.1, 4.45, 0.95, 0.6], [1.9, -1.7, 4.4, 1.3, 0.7], [0.9, -3.1, 4.8, 1.5, 0.85], [2.4, 1.1, 4.8, 1.2, 0.7], [3, 2.6, 5.4, 1.5, 0.85], [-2.3, -1.4, 5.8, 1.7, 0.9]],
      dahan: [[11, 0.105, [[0.02, -0.46, 2.9], [0.03, -0.6, 3.08], [0.03, -0.67, 3.32], [0.02, -0.71, 3.52], [0, -0.76, 3.75], [-0.05, -0.83, 4.4], [-0.2, -1.05, 5.4], [-0.5, -1.7, 6.8]]], [14, 0.215, [[0, 0.14, 4.05], [0, 0.33, 4.42], [0.1, 1.1, 4.96], [0.2, 1.9, 5.33], [0.3, 3, 6.75], [0.3, 4.1, 7.45]]], [16, 0.19, [[-0.25, 0.4, 4.95], [-0.6, 0.85, 5.9], [-1.1, 1.55, 7.1], [-1.6, 2.1, 8.2]]], [16, 0.2, [[0.2, -0.05, 5.1], [0.5, -0.15, 6.8], [0.6, -0.4, 9.6]]], [16, 0.14, [[0.4, 0.05, 4.7], [1.3, 0, 5.8], [2.4, -0.4, 7]]]]
    } }),
    () => lebat(222, { ...KAYA, H: 19, R: 6.8, batang: 0.32, pokok: {
      sumbu: [[0, 0, -0.5, 0.6], [0, 0, -0.1, 0.5], [0, 0, 0.12, 0.43], [0, 0, 0.47, 0.4], [0.01, 0.02, 0.87, 0.37], [0.02, 0.03, 1.27, 0.36], [0.02, 0.03, 1.57, 0.38], [0.02, 0.02, 1.87, 0.35], [0.03, 0.05, 2.17, 0.35], [0.03, 0.05, 2.57, 0.36], [0.02, 0.04, 3.17, 0.37], [0, 0.02, 3.77, 0.38], [0, 0, 4.17, 0.39]],
      benjol: [[1.72, 1.14, 0.42, 0.8, 0.2], [1.0, -1.2, 0.4, 0.7, 0.22], [0.1, 2.7, 0.3, 0.4, 0.2]], tajuk: [0.45, -0.45], arah: 0.029,
      juntai: [[-2.6, 1.8, 5.8, 1.6, 0.9], [2.4, 0.6, 5.7, 1.6, 0.9], [0.6, -2.8, 5.8, 1.6, 0.9]],
      dahan: [[12, 0.17, [[-0.3, 0.4, 4.6], [-0.9, 1.2, 5.6], [-1.5, 2.2, 7]]], [12, 0.18, [[0.3, -0.35, 4.7], [1.1, -1, 5.5], [2.2, -1.8, 6.8]]], [12, 0.2, [[0.1, 0.1, 5.2], [0.3, 0.3, 7.2], [0.2, 0.2, 9.4]]], [10, 0.12, [[-0.32, -0.3, 3.7], [-0.8, -0.9, 4.7], [-1.6, -1.9, 6.1]]]]
    } })
  ],
  // Dacrycarpus imbricatus: straight dark masts some twenty-five metres tall, narrow crowns of soft light-green tufts
  jamuju: [
    () => jamuju(261, 27, 3.4, 3.2, 0.2, [0x98b24a, 0xa8c256, 0x829d40, 0xb8cd62]), () => jamuju(262, 24.5, 3.1, 4.6, 0.27, [0x829d44, 0x92ac4e, 0x718c3c, 0xa1b857]), () => jamuju(263, 25, 3.8, 1.6, 0.175, [0xa2ba48, 0xb4ca55, 0x8ca641, 0x7a943b]),
    // the old ones by the southern gate: darker, olive, crowns closed almost to the ground; the last has a long bare trunk
    () => jamuju(264, 31, 3.3, 2.4, 0.15, [0x66752f, 0x778638, 0x566527, 0x87964a], 1.5), () => jamuju(268, 26, 2.6, 4.2, 0.15, [0x5e6d2f, 0x6f7f39, 0x4f5d27, 0x7e8d47], 1.5), () => jamuju(269, 31, 3.4, 9.5, 0.16, [0x55642b, 0x647334, 0x475523, 0x74833f], 1.4)
  ],
  // a round, billowing conifer with threadlike needles (cemara udang), kept low at the corners of the upper plaza
  udang: [() => lebat(265, { H: 7, R: 3.3, cabang: 0.9, dasar: 0.2, batang: 0.13, condong: 0.4, bentuk: "bulat", gumpal: 46, kartu: 3400, s: 0.33, daun: [["udang", 1]], warna: [0x78ab4c, 0x89bc5a, 0x679740], kulit: kasar, rumpun: 3 })],
  // old trees of the same kind by the eastern road: tall, olive, their crowns in loose feathery heaps
  cemaratua: [
    () => lebat(271, { H: 15.5, R: 6.2, cabang: 3.4, dasar: 3.2, batang: 0.3, condong: 0.7, bentuk: "kubah", gumpal: 30, kartu: 3000, s: 0.62, daun: [["udang", 0.85], ["cemara", 0.15]], warna: [0x8c9246, 0x9ca151, 0x7b803c, 0x6d7238], kulit: kasar }),
    () => lebat(272, { H: 11.5, R: 4.4, cabang: 2.6, dasar: 2.2, batang: 0.21, condong: 0.8, bentuk: "kubah", gumpal: 20, kartu: 2000, s: 0.58, daun: [["udang", 1]], warna: [0x7d8c40, 0x8d9b4b, 0x6d7a37], kulit: kasar })
  ],
  // a small tree whose leaves have all turned yellow and orange
  senja: [() => lebat(267, { H: 9, R: 3.6, cabang: 1.7, dasar: 1.5, batang: 0.09, condong: 0.6, bentuk: "kubah", gumpal: 18, kartu: 1500, s: 0.3, daun: [["lonjong", 0.6], ["majemuk", 0.4]], warna: [0xc4c043, 0xd3cb4d, 0xacb145, 0x8ba344, 0xcfa347], kulit: halus })],
  // the tall one on the lawn of the western hall, drawn limb by limb after a photograph whose camera is solved: a pale smooth
  // trunk that parts into three, a skirt of leaves round the fork, and an airy crown with the sky between its limbs
  halamanaula: [() => lebat(281, { H: 18.4, R: 7.9, cabang: 3.4, dasar: 7.2, batang: 0.3, bentuk: "kubah", gumpal: 27, kartu: 3600, s: 0.41, daun: [["lonjong", 0.8], ["gantung", 0.2]], warna: [0x57722f, 0x627e36, 0x475f28, 0x6d873a], kulit: { b: B.kulithalus, w: 0x8c8a78, k: 0.25 }, pokok: {
    sumbu: [[0, 0, -0.5, 0.52], [0, 0, -0.06, 0.42], [0.01, 0, 0.1, 0.3], [0, 0, 0.3, 0.265], [-0.02, 0, 0.6, 0.255], [-0.03, 0, 0.9, 0.25], [-0.08, 0, 1.2, 0.215], [-0.12, 0, 1.6, 0.185], [-0.14, 0, 2, 0.172], [-0.165, 0, 2.5, 0.166], [-0.18, 0, 3, 0.18], [-0.2, 0, 3.4, 0.175]],
    benjol: [[0.06, 0.3, 0.2, 0.4, 0.12], [0.05, 1.8, 0.2, 0.35, 0.1], [0.06, 3.2, 0.22, 0.4, 0.13], [0.05, 4.6, 0.2, 0.35, 0.1], [0.06, 5.5, 0.2, 0.35, 0.09]], tajuk: [-0.6, 0], arah: 2.309,
    juntai: [[-1.5, -0.5, 4.9, 1.15, 1.1], [-1.1, 0.9, 3.6, 1.05, 0.75], [1.1, 0.6, 4.5, 1.25, 1.15], [1.2, -0.6, 5.4, 1.05, 0.8], [0.1, 1.2, 5.5, 1.15, 0.8], [-0.1, -1.25, 4.6, 1.15, 1], [1.5, 0.1, 3.1, 0.6, 0.45], [-1.6, 0.3, 6, 0.9, 0.6], [-2.2, -0.6, 7.6, 0.8, 0.5], [-5.2, -1.4, 9.4, 1.5, 0.8], [-7.3, -1.2, 9.6, 1.2, 0.8], [-7.2, -2, 12.6, 1.4, 1], [-6.2, -1.5, 8.4, 0.7, 0.35], [4.6, -0.8, 10.2, 1.5, 1], [6.3, -0.6, 11.6, 1.3, 1.1], [4.3, -1.8, 8.1, 1, 0.6], [5.1, -1.9, 7.3, 0.6, 0.4], [2.3, -1, 6.9, 0.6, 0.4], [2.9, -1.3, 9, 0.9, 0.7], [0.4, 4.8, 10.6, 1.5, 0.9], [-1.2, -4.8, 10.8, 1.5, 0.9]],
    dahan: [
      [11, 0.135, [[-0.34, -0.02, 3.7], [-0.49, -0.04, 4.05], [-0.58, -0.07, 4.5], [-0.86, -0.1, 5.5], [-1.03, -0.1, 6.4], [-1.16, -0.1, 7.4], [-1.43, -0.18, 8.2], [-1.6, -0.25, 8.7], [-1.7, -0.3, 9.25], [-2.1, -0.5, 9.85], [-2.55, -0.75, 10.5], [-3, -1, 11.1], [-3.4, -1.3, 11.75]]],
      [11, 0.14, [[-0.06, 0.03, 3.8], [0.02, 0.06, 4.3], [0.1, 0.1, 5.4], [0.12, 0.15, 6.5], [0.09, 0.2, 7.5], [0.02, 0.25, 8.3], [-0.1, 0.35, 8.95], [-0.2, 0.5, 9.8], [-0.3, 0.7, 11.1], [-0.36, 0.9, 12.2], [-0.75, 1.1, 13.4], [-1.05, 1.25, 14.5]]],
      [5, 0.155, [[0.12, 0, 1.15], [0.2, 0, 1.5], [0.28, 0, 2], [0.46, 0.02, 2.5], [0.62, 0.04, 3], [0.72, 0.06, 3.5], [0.8, 0.08, 4.3], [0.85, 0.1, 5.5], [0.89, 0.1, 6.5], [0.92, 0.1, 7.5], [0.98, 0.05, 8.3], [0.95, 0, 9], [0.85, -0.05, 9.8], [0.8, -0.1, 10.7], [1.2, -0.3, 11.4], [1.4, -0.45, 11.9], [1.7, -0.65, 12.6], [1.9, -0.8, 13.3]]],
      [19, 0.085, [[-1.9, -0.5, 8.85], [-2.35, -0.85, 9.45], [-2.82, -1.2, 10], [-3.28, -1.6, 10.7], [-3.75, -2, 11.2], [-4.35, -2.4, 11.5], [-5, -2.7, 11.8]]],
      [57, 0.05, [[-3.7, -1.3, 9.95], [-4.6, -1.5, 10], [-5.6, -1.6, 9.7], [-6.6, -1.6, 9.2]]],
      [33, 0.06, [[-0.77, 1.2, 11.4], [-1.3, 1.7, 11.85], [-1.9, 2.2, 12.5], [-2.5, 2.7, 12.95], [-3, 3, 13.3]]],
      [32, 0.045, [[-1.03, 0.9, 10], [-1.85, 1.3, 10.4], [-2.5, 1.6, 10.7]]],
      [45, 0.06, [[0.75, 0.15, 7.05], [0.62, 0.3, 7.7], [0.42, 0.5, 8.3], [0.25, 0.8, 8.9], [0.2, 1.2, 9.8], [0.35, 1.7, 10.9]]],
      [45, 0.085, [[1.05, -0.05, 6.7], [1.28, -0.2, 7.2], [1.45, -0.3, 7.85], [1.6, -0.4, 8.45], [1.9, -0.5, 9.1], [2.47, -0.6, 9.5], [3, -0.7, 9.9], [3.55, -0.7, 10.25], [4.3, -0.6, 10.7], [5.2, -0.4, 11.2]]],
      [50, 0.06, [[1.05, -0.4, 10.8], [1.6, -0.9, 11], [2.35, -1.5, 11.1], [3.3, -2.1, 11]]],
      [84, 0.035, [[2.47, -1, 8.75], [3.27, -1.5, 8.2], [3.9, -1.9, 7.6]]],
      [29, 0.07, [[0.1, 1, 8.2], [0.2, 2.2, 9.2], [0.4, 3.6, 10.2]]], [17, 0.07, [[-1.3, -1, 8.1], [-1.3, -2.2, 9.2], [-1.2, -3.6, 10.3]]], [48, 0.06, [[1.2, -1.1, 9.9], [1.4, -2.4, 11], [1.5, -3.6, 11.8]]]
    ]
  } })],
  // a clump of stems under one broad light crown, on the terrace west of the lower court
  rumpun: [() => lebat(266, { H: 13.5, R: 8, cabang: 2.4, dasar: 3, batang: 0.27, condong: 0.9, bentuk: "kubah", gumpal: 30, kartu: 3000, s: 0.5, daun: [["lonjong", 0.75], ["majemuk", 0.25]], warna: [0x7d9a3c, 0x8ca847, 0x6b8735, 0x9ab04e], kulit: { b: B.kulithalus, w: 0x6f6658, k: 0.45 }, rumpun: 5 })],
  kecil: [
    () => lebat(121, { H: 6.2, R: 2.5, cabang: 1.7, dasar: 1.9, batang: 0.075, condong: 0.35, bentuk: "bulat", gumpal: 9, kartu: 620, s: 0.32, daun: [["lebar", 1]], warna: [0x4d6d33, 0x5a7c3b], kulit: halus }),
    () => lebat(122, { H: 6.8, R: 2.8, cabang: 2.0, dasar: 2.1, batang: 0.085, condong: 0.5, bentuk: "kubah", gumpal: 8, kartu: 560, s: 0.35, daun: [["hati", 1]], warna: [0x5b7f38, 0x67893f], kulit: halus }),
    () => lebat(123, { H: 5.6, R: 2.9, cabang: 1.4, dasar: 1.8, batang: 0.08, condong: 0.4, bentuk: "kubah", gumpal: 9, kartu: 600, s: 0.32, daun: [["majemuk", 1]], warna: [0x50702f, 0x5d7c37], kulit: kasar, rumpun: 3 }),
    () => lebat(124, { H: 7.4, R: 2.0, cabang: 1.6, dasar: 1.5, batang: 0.08, condong: 0.2, bentuk: "lonjong", gumpal: 10, kartu: 620, s: 0.29, daun: [["lonjong", 1]], warna: [0x3e5b2c, 0x476634], kulit: kasar })
  ],
  perak: [
    () => lebat(131, { H: 7.6, R: 3.6, cabang: 1.7, dasar: 2.3, batang: 0.12, condong: 0.6, bentuk: "kubah", gumpal: 12, kartu: 900, s: 0.35, daun: [["perak", 1]], warna: [0x809972, 0x8aa37c, 0x738c69], kulit: halus, rumpun: 3 }),
    () => lebat(132, { H: 8.4, R: 3.3, cabang: 2.2, dasar: 2.8, batang: 0.12, condong: 0.8, bentuk: "bulat", gumpal: 10, kartu: 820, s: 0.35, daun: [["perak", 1]], warna: [0x79936b, 0x869e76], kulit: halus, rumpun: 2 })
  ],
  trembesi: [
    () => lebat(141, { H: 14, R: 9.2, cabang: 3.6, dasar: 6.8, batang: 0.42, condong: 0.8, bentuk: "payung", gumpal: 21, kartu: 1900, s: 0.55, daun: [["majemuk2", 0.8], ["majemuk", 0.2]], warna: [0x567534, 0x62813c, 0x4a682e], kulit: kasar, akar: 1.1 }),
    () => lebat(142, { H: 16, R: 8.4, cabang: 4.6, dasar: 8.4, batang: 0.38, condong: 1.0, bentuk: "payung", gumpal: 18, kartu: 1700, s: 0.55, daun: [["majemuk2", 1]], warna: [0x4f6e30, 0x5b7a38], kulit: kasar, akar: 1.0 })
  ],
  // Terminalia mantaly: a straight pole with flat storeys of small bright leaves
  ketapang: [
    () => lebat(145, { H: 13, R: 6.8, cabang: 3.6, dasar: 4.6, batang: 0.2, condong: 0.15, bentuk: "tingkat", gumpal: 30, kartu: 2300, s: 0.34, daun: [["majemuk", 0.55], ["lebar", 0.45]], warna: [0x5d8038, 0x6a8d41, 0x527432], kulit: halus }),
    () => lebat(146, { H: 10.5, R: 4.6, cabang: 3, dasar: 3.9, batang: 0.15, condong: 0.2, bentuk: "tingkat", gumpal: 28, kartu: 1700, s: 0.3, daun: [["majemuk", 0.6], ["lebar", 0.4]], warna: [0x64873c, 0x719446, 0x587b35], kulit: halus })
  ],
  cemara: [() => araukaria(151, 21, 2.9), () => araukaria(152, 17, 3.1)],
  cook: [() => cook(157, 31.8, 3.9, MENARA), () => cook(158, 38, 5.1, MENARA_LANCIP), () => cook(159, 18, 2.9, MENARA)],
  // a crown that has shed most of its leaves: fine twigs against the sky, yellowing tufts at their ends
  gersang: [() => lebat(241, { H: 14.6, R: 5.7, cabang: 3.2, dasar: 3.4, batang: 0.25, condong: 0.6, rumpun: 3, bentuk: "kubah", gumpal: 26, kartu: 3400, s: 0.145, daun: [["majemuk2", 0.55], ["lonjong", 0.45]], warna: [0x7f873a, 0x6f7d34, 0x918d44, 0x667430], kulit: { b: B.kulithalus, w: 0x7d7566, k: 0.5 }, gundul: 4600, polong: 260 }),
    // turning yellow-brown, with most of its leaves still on; and a big one that is bare
    () => lebat(243, { H: 16, R: 7, cabang: 3.6, dasar: 5, batang: 0.26, condong: 1, bentuk: "kubah", gumpal: 24, kartu: 2300, s: 0.17, daun: [["majemuk2", 0.55], ["lonjong", 0.3], ["kering", 0.15]], warna: [0x6e6c36, 0x62622f, 0x7a6d3c, 0x755b38], kulit: { b: B.kulithalus, w: 0x776c5e, k: 0.5 }, gundul: 4200, polong: 420 }),
    () => lebat(245, { H: 21, R: 9, cabang: 4.4, dasar: 6.5, batang: 0.36, condong: 1.2, bentuk: "kubah", gumpal: 24, kartu: 420, s: 0.27, daun: [["lonjong", 0.8], ["kering", 0.2]], warna: [0x857d38, 0x77753a, 0x92803e], kulit: { b: B.kulithalus, w: 0x7a7061, k: 0.5 }, gundul: 2000 }),
    // two slim stems from one foot under a high, thin, rusty crown: the tall tree at the end of the courts' western tribune
    () => lebat(246, { H: 21.5, R: 7.4, cabang: 6.4, dasar: 10.5, batang: 0.25, condong: 1.6, rumpun: 2, bentuk: "bulat", gumpal: 22, kartu: 1500, s: 0.46, daun: [["lonjong", 0.85], ["kering", 0.15]], warna: [0x77763a, 0x8a7a3e, 0x667038, 0x957f45], kulit: { b: B.kulithalus, w: 0x6e6254, k: 0.5 } })],
  // Pinus merkusii: a tall trunk, level pads of long needles with sky between them
  tusam: [() => tusam(247, 29, 5.6), () => tusam(251, 24, 5.4)],
  // a broad low crown of small leaves, olive in the shade and yellow where the sun strikes it
  zaitun: [() => lebat(249, { H: 11, R: 4.7, cabang: 2, dasar: 2.2, batang: 0.24, condong: 0.8, bentuk: "bulat", gumpal: 26, kartu: 2600, s: 0.33, daun: [["lonjong", 1]], warna: [0x7c8431, 0x8f9338, 0x67722c, 0xa09f41], kulit: kasar })],
  juniper: [() => juniper(155, 11.9, 3.3), () => juniper(156, 8.5, 2.2)],
  palem: [() => palem(161, 9, 2.6, 0.19, 0x4d6a30), () => palem(162, 7.4, 2.4, 0.14, 0x587536), () => palem(163, 10.5, 2.7, 0.2, 0x456229)],
  // the old oil palms along nearly every road of the campus, ferns on their trunks
  sawit: [() => sawit(301, 10.5, 4.4, 0.3, 0x3f5a2b), () => sawit(302, 9.2, 4.1, 0.33, 0x48642f), () => sawit(303, 12, 4.6, 0.28, 0x3b5528)],
  // royal palms round the Bundaran
  palemraja: [() => palem(311, 13, 3.1, 0.24, 0x4a6830), () => palem(312, 11.5, 2.9, 0.22, 0x537236)],
  // the hanging-leaved columns on Jalan Veteran
  glodokan: [
    () => lebat(321, { H: 14, R: 1.75, cabang: 0.9, dasar: 0.5, batang: 0.16, condong: 0.2, bentuk: "lonjong", gumpal: 30, kartu: 1500, s: 0.46, daun: [["gantung", 1]], warna: [0x4a6a2a, 0x557832, 0x3f5c25, 0x66873c], kulit: kasar }),
    () => lebat(322, { H: 11.5, R: 1.55, cabang: 0.8, dasar: 0.4, batang: 0.14, condong: 0.25, bentuk: "lonjong", gumpal: 26, kartu: 1300, s: 0.46, daun: [["gantung", 1]], warna: [0x50702d, 0x5c7f36, 0x446328], kulit: kasar })
  ],
  flamboyan: [() => lebat(171, { H: 12.5, R: 10, cabang: 3.0, dasar: 6.4, batang: 0.42, condong: 1.2, bentuk: "payung", gumpal: 22, kartu: 2000, s: 0.56, daun: [["majemuk2", 1]], warna: [0x567534, 0x62813c], bunga: ["flamboyan", 0.72], kulit: halus, akar: 1.2 })],
  kuning: [() => lebat(172, { H: 11.5, R: 7.6, cabang: 3.0, dasar: 4.2, batang: 0.3, condong: 0.9, bentuk: "kubah", gumpal: 16, kartu: 1500, s: 0.52, daun: [["lebar", 1]], warna: [0x5c7c36, 0x688741], bunga: ["kuning", 0.7], kulit: kasar })],
  bungur: [() => lebat(173, { H: 10.5, R: 4.4, cabang: 2.4, dasar: 3.0, batang: 0.16, condong: 0.6, bentuk: "kubah", gumpal: 12, kartu: 1100, s: 0.42, daun: [["lebar", 1]], warna: [0x51713a, 0x5e7f42], bunga: ["bungur", 0.55], kulit: halus })],
  kamboja: [() => kamboja(206, 3.2, 1.7, 4), () => kamboja(209, 4.4, 2.8, 5), () => kamboja(208, 2.6, 1.15, 3, 0xf6ece2)],
  kambojatua: [() => kambojaTua(231, 4.4, 4.7), () => kambojaTua(236, 4.6, 4.3), () => kambojaTua(233, 3.6, 2.7)],
  // golden cane palms, knee-high trunk and arching yellow fronds
  pinang: [() => palem(164, 2.7, 1.7, 0.075, 0x8d9142), () => palem(165, 3.2, 2.3, 0.09, 0x5d7a3a), () => palem(166, 7, 2.3, 0.075, 0x5c7a34, 0xb0842c)],
  pisang: [() => pisang(181, 3.6, 1.8), () => pisang(182, 4.2, 2.0)],
  bambu: [() => bambu(191, 10, 3.4), () => bambu(192, 8.5, 3.0)],
  perdu: [
    () => semak(201, 1.9, 1.5, "majemuk", [0x4d6d30, 0x5a7a38], 90, 0.42), () => semak(202, 2.1, 1.6, "bugenvil", [0xffffff], 95, 0.42), () => semak(203, 1.6, 1.4, "hati", [0x55773a, 0x638544], 70, 0.42),
    () => semak(204, 1.7, 1.5, "lebar", [0x486830, 0x56763a], 80, 0.42)
  ]
}
PURWA["pinus"] = PURWA["cemara"]!

/** Jari-jari batang purwarupa antara setengah dan satu setengah meter dari tanah. */
function pangkalOf(p: Purwa): number {
  const b = p.lod[0]!.batang.potongan(), r: Array<number> = []
  for (let i = 0; i < b.titik; i++) { const z = b.pos[i * 3 + 1]!; if (z > 0.4 && z < 1.6) r.push(Math.hypot(b.pos[i * 3]!, b.pos[i * 3 + 2]!)) }
  return r.length ? r.sort((x, y) => x - y)[Math.floor(r.length * 0.8)]! : 0
}

/** Purwarupa yang sudah menjadi larik. */
export interface PurwaSiap {
  readonly tinggi: number
  readonly jari: number
  readonly tetap?: number
  /** Jari-jari batangnya setinggi dada (m). */
  readonly pangkal: number
  readonly lod: ReadonlyArray<{ readonly daun: Mentah; readonly batang: Mentah | null }>
}
/** Tumbuhkan semua purwarupa sebuah jenis; jenis yang tak dikenal menjadi pohon rindang. */
export const tumbuhkan = (jenis: string): Array<PurwaSiap> => (PURWA[jenis] ?? PURWA["rindang"]!).map((buat) => {
  const p = buat()
  return { tinggi: p.tinggi, jari: p.jari, ...(p.tetap === undefined ? {} : { tetap: p.tetap }), pangkal: pangkalOf(p), lod: p.lod.map((l) => ({ daun: l.daun.mentah(), batang: l.batang.kosong() ? null : l.batang.mentah() })) }
})
