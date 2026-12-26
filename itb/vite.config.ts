import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { defineConfig } from "vite"

/** A short fingerprint of everything in public/nyata: browsers keep those files for a year, until this changes. */
const sidik = (() => {
  const h = createHash("sha256")
  for (const f of readdirSync("public/nyata", { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).sort()) h.update(f).update(readFileSync(f))
  return h.digest("hex").slice(0, 10)
})()

export default defineConfig(({ command }) => ({
  define: { __SIDIK__: JSON.stringify(command === "build" ? sidik : "") }
}))
