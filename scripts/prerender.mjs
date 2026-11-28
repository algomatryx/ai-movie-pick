// Injects the server-rendered app into dist/index.html after `vite build`.
// Run via `npm run build` (see package.json).
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const root = path.resolve(import.meta.dirname, "..")
const htmlPath = path.join(root, "dist", "index.html")
const ssrDir = path.join(root, "dist-ssr")

const entry = fs.readdirSync(ssrDir).find((f) => /^entry-server\.(m?js)$/.test(f))
if (!entry) throw new Error(`entry-server bundle not found in ${ssrDir}`)

const { render } = await import(pathToFileURL(path.join(ssrDir, entry)).href)
const appHtml = render()

const html = fs.readFileSync(htmlPath, "utf8")
const placeholder = '<div id="root"></div>'
if (!html.includes(placeholder)) throw new Error("Root placeholder not found in dist/index.html")

fs.writeFileSync(htmlPath, html.replace(placeholder, `<div id="root">${appHtml}</div>`))
fs.rmSync(ssrDir, { recursive: true, force: true })

console.log(`Prerendered ${(appHtml.length / 1024).toFixed(1)} KB of HTML into dist/index.html`)
