/**
 * Memotret peta untuk README dan sampul, dari hasil bangun yang sedang disajikan.
 *
 *     pnpm build && pnpm preview --port 5250 &
 *     node alat-ub/potret.mjs http://localhost:5250 FOLDER [nama ...]
 *
 * Perlu Google Chrome dan kartu grafis. Kamera: x, y, z, lalu titik yang dilihat (meter dari tengah kampus).
 */
import { mkdirSync } from "node:fs"
import { chromium } from "playwright"

const POTRET = {
  fkg: { waktu: "pagi", dari: [-31, -372, 11], ke: [10, -384, 10] },
  gapura: { waktu: "siang", dari: [-120, -518, 4], ke: [-123, -470, -1] },
  sawit: { waktu: "siang", dari: [-110, -340, 14], ke: [-60, -150, 2] },
  kampus: { waktu: "siang", dari: [-60, -760, 260], ke: [0, -160, 0] },
  bundaran: { waktu: "sore", dari: [-60, -150, 26], ke: [-10, 0, 20] },
  rektorat: { waktu: "sore", dari: [-66, -62, 9], ke: [-112, -58, 6] },
  utara: { waktu: "sore", dari: [82, 108, 69], ke: [4, 256, 20] },
  malam: { waktu: "malam", dari: [-60, -150, 26], ke: [-10, 0, 14] },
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
