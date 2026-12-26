/**
 * Memotret peta untuk README dan sampul, dari hasil bangun yang sedang disajikan.
 *
 *     pnpm build && pnpm preview --port 5250 &
 *     node alat-itb/potret.mjs http://localhost:5250 FOLDER [nama ...]
 *
 * Perlu Google Chrome dan kartu grafis. Kamera: x, y, z, lalu titik yang dilihat (meter dari tengah kampus).
 */
import { mkdirSync } from "node:fs"
import { chromium } from "playwright"

const POTRET = {
  gerbang: { waktu: "siang", dari: [7.31, -200.95, 2], ke: [4.48, -180.52, 4.55] },
  kolam: { waktu: "siang", dari: [4.74, 87.72, 8.8], ke: [4.01, 90.32, 7.26] },
  aula: { waktu: "sore", dari: [-2.83, -161.19, 21.19], ke: [34.91, -106.25, 13.79] },
  poros: { waktu: "sore", dari: [-2.46, 21.11, 29.24], ke: [-2.42, 88.74, 7.15] },
  taman: { waktu: "sore", dari: [-4.56, 86.39, 8.81], ke: [-3.05, 82.45, 8.21] },
  utara: { waktu: "sore", dari: [-70.25, 804.44, 186.25], ke: [-31.05, 163.28, 0] },
  malam: { waktu: "malam", dari: [-2.46, 21.11, 29.24], ke: [-2.42, 88.74, 7.15] },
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
