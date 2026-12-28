#!/usr/bin/env node
/**
 * Minimal static server for previewing the generated site in .output/public.
 * Usage: node scripts/preview.mjs [port]
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'

const root = resolve('.output/public')
const port = Number(process.argv[2] || process.env.PORT || 4173)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    let pathname = decodeURIComponent(url.pathname)
    if (pathname.endsWith('/')) pathname += 'index.html'
    let file = normalize(join(root, pathname))
    if (!file.startsWith(root)) {
      res.writeHead(403).end('Forbidden')
      return
    }
    let info = await stat(file).catch(() => null)
    if (!info) {
      const dirIndex = join(root, pathname, 'index.html')
      const dirInfo = await stat(dirIndex).catch(() => null)
      if (dirInfo?.isFile()) {
        res.writeHead(302, { location: `${pathname}/${url.search}` })
        res.end()
        return
      }
      const fallback = join(root, '404.html')
      const fallbackInfo = await stat(fallback).catch(() => null)
      if (fallbackInfo?.isFile()) {
        res.writeHead(404, { 'content-type': MIME['.html'] })
        res.end(await readFile(fallback))
      } else {
        res.writeHead(404, { 'content-type': MIME['.txt'] })
        res.end('Not found')
      }
      return
    }
    if (info.isDirectory()) {
      file = join(file, 'index.html')
      info = await stat(file).catch(() => null)
      if (!info) {
        res.writeHead(404).end('Not found')
        return
      }
    }
    const body = await readFile(file)
    res.writeHead(200, {
      'content-type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-cache',
    })
    res.end(body)
  } catch (error) {
    res.writeHead(500).end(String(error))
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Previewing .output/public at http://127.0.0.1:${port}`)
})
