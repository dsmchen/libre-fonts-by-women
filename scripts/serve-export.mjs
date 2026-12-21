#!/usr/bin/env node
/**
 * Serve the static export in out/ for local preview and Playwright tests.
 *
 * Uses only Node's built-in HTTP server so tests do not need network access.
 * Set PORT (default 4173) and HOST (default 127.0.0.1) to override.
 */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'out')
const PORT = Number(process.env.PORT ?? 4173)
const HOST = process.env.HOST ?? '127.0.0.1'

const TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.otf': 'font/otf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
}

if (!existsSync(ROOT)) {
  console.error('  missing out/ — run `npm run build` first')
  process.exit(1)
}

function resolveFile(pathname) {
  let relative
  try {
    relative = decodeURIComponent(pathname).replace(/^\/+/, '')
  } catch {
    return { status: 400 }
  }

  const target = resolve(ROOT, relative)
  if (target !== ROOT && !target.startsWith(`${ROOT}${sep}`)) {
    return { status: 403 }
  }
  if (!existsSync(target)) return { status: 404 }

  const stats = statSync(target)
  const file = stats.isDirectory() ? join(target, 'index.html') : target
  if (!existsSync(file) || !statSync(file).isFile()) return { status: 404 }
  return { file }
}

const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' })
    response.end()
    return
  }

  const url = new URL(request.url ?? '/', `http://${HOST}`)
  let result = resolveFile(url.pathname)
  let status = 200

  if (result.status) {
    status = result.status
    const notFound = join(ROOT, '404.html')
    result = existsSync(notFound) ? { file: notFound } : result
  }

  if (!result.file) {
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end(status === 404 ? 'Not found' : 'Bad request')
    return
  }

  response.writeHead(status, {
    'Content-Type': TYPES[extname(result.file)] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
  })
  if (request.method === 'HEAD') {
    response.end()
    return
  }
  createReadStream(result.file).pipe(response)
})

server.listen(PORT, HOST, () => {
  console.log(`Serving out/ at http://${HOST}:${PORT}`)
})
