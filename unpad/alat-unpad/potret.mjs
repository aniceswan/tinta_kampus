/**
 * Memotret peta untuk README dan sampul, dari hasil bangun yang sedang disajikan.
 *
 *     pnpm build && pnpm preview --port 5250 &
 *     node alat-unpad/potret.mjs http://localhost:5250 FOLDER [nama ...]
 *
 * Perlu Google Chrome dan kartu grafis. Kamera: x, y, z, lalu titik yang dilihat (meter dari tengah kampus).
 */
import { mkdirSync } from "node:fs"
import { chromium } from "playwright"

const POTRET = {
  rektorat: { waktu: "sore", dari: [-275, 448, 9], ke: [-200, 525, 8] },
  tugu: { waktu: "siang", dari: [299, -684, 7], ke: [292.5, -655, 5] },
  masjid: { waktu: "pagi", dari: [250, -591, 5], ke: [205, -572, 9] },
  jembatan: { waktu: "sore", dari: [528, 6, 20], ke: [586, -6, 5] },
  stadion: { waktu: "siang", dari: [300, -500, 30], ke: [370, -560, 0] },
  kampus: { waktu: "siang", dari: [120, -900, 300], ke: [20, -120, 0] },
  lereng: { waktu: "sore", dari: [300, -90, 34], ke: [180, 60, 6] },
  malam: { waktu: "malam", dari: [-275, 448, 9], ke: [-200, 525, 8] }
}
const [alamat = "http://localhost:5250", folder = "potret", ...pilih] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--ignore-gpu-blocklist", "--enable-gpu", ...(process.platform === "linux" ? ["--use-angle=vulkan", "--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE", "--disable-vulkan-surface"] : [])] })
const p = await b.newPage({ viewport: { width: 1600, height: 900 } })
p.on("pageerror", (e) => console.log("galat:", e.message))
let lalu = ""
for (const [nama, { waktu, dari, ke }] of Object.entries(POTRET)) {
  if (pilih.length && !pilih.includes(nama)) continue
  if (waktu !== lalu) {
    await p.goto(`${alamat}/?menu=0&label=0&kualitas=tinggi&waktu=${waktu}`)
    await p.waitForFunction(() => document.querySelector("#loading")?.classList.contains("done"), null, { timeout: 60000 })
    await p.addStyleTag({ content: "#kampus > :not(#kanvas) { visibility: hidden !important }" })
    await p.waitForTimeout(6000)
    lalu = waktu
  }
  await p.evaluate(([a, k]) => window.kampus.lihat(...a, ...k), [dari, ke])
  await p.waitForTimeout(3500)
  await p.screenshot({ path: `${folder}/${nama}.png` })
  console.log(nama)
}
await b.close()
