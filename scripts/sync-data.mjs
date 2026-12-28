import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'data', 'sms')
const destDir = path.join(root, 'public', 'data')
const files = ['platforms.json', 'link-status.json', 'live-prices.json']

fs.mkdirSync(destDir, { recursive: true })

let copied = 0
for (const file of files) {
  const src = path.join(srcDir, file)
  if (!fs.existsSync(src)) {
    console.warn(`[sync-data] skip missing ${file}`)
    continue
  }
  fs.copyFileSync(src, path.join(destDir, file))
  copied++
}

console.log(`[sync-data] copied ${copied} data file(s) to public/data`)
