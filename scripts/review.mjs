// Local preview of the packaged build. No external dependencies.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const dist = new URL('../dist/', import.meta.url)
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain',
}
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  const file = path.slice(1) + (path.endsWith('/') ? 'index.html' : '')
  const type = mime[extname(file)]
  if (!type || !/^[\w./-]+$/.test(file) || file.includes('..') || file.startsWith('/')) {
    res.writeHead(404).end()
    return
  }
  try {
    const body = await readFile(new URL(file, dist))
    res.writeHead(200, { 'Content-Type': type }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(4175, '127.0.0.1', () => console.log('Open http://127.0.0.1:4175/  •  Ctrl+C stops the preview'))
