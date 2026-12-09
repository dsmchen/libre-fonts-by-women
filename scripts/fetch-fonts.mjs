#!/usr/bin/env node
/**
 * Fetch the .woff2/.woff/.otf files referenced by src/data/fonts.json.
 *
 * GitLab is the preferred source; files added after the repository's last
 * commit (2023) fall back to the Wayback Machine snapshot of the live site.
 *
 * Usage:
 *   npm run data:download           # resume: skips valid existing files
 *   npm run data:download -- --force
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = join(ROOT, 'src/data/fonts.json')
const FONT_DIR = join(ROOT, 'public/fonts')
const CACHE = join(ROOT, '.cache/fonts-import')
const CDX_CACHE = join(CACHE, 'cdx')
const GITLAB_RAW = 'https://gitlab.com/lfurter/by-womxn/-/raw/master/fonts/'
const LIVE = 'https://www.design-research.be/by-womxn/fonts/'
const USER_AGENT = 'libre-fonts-by-women-data-import/1.0'

const FORCE = process.argv.includes('--force')
const CONCURRENCY = 3

const fonts = JSON.parse(readFileSync(DATA_FILE, 'utf8'))
const files = [
  ...new Set(
    fonts
      .flatMap((font) => font.faces.map((face) => face.file))
      .filter((file) => !file.startsWith('http')),
  ),
].sort()

function isFontFile(path) {
  if (!existsSync(path)) return false
  const buffer = readFileSync(path)
  if (buffer.length < 4) return false
  const magic = buffer.subarray(0, 4).toString('latin1')
  return (
    magic === 'wOF2' ||
    magic === 'wOFF' ||
    magic === 'OTTO' ||
    magic === 'true' ||
    magic === '\u0000\u0001\u0000\u0000'
  )
}

function writeFont(file, buffer) {
  const target = join(FONT_DIR, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, buffer)
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchBinary(url, attempts = 3) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'user-agent': USER_AGENT },
        redirect: 'follow',
      })
      if (response.status === 404) return null
      if (!response.ok) throw new Error(`${response.status}`)
      const buffer = Buffer.from(await response.arrayBuffer())
      const magic = buffer.subarray(0, 4).toString('latin1')
      if (
        !['wOF2', 'wOFF', 'OTTO', 'true', '\u0000\u0001\u0000\u0000'].includes(
          magic,
        )
      ) {
        throw new Error(`unexpected content (${buffer.length} bytes)`)
      }
      return buffer
    } catch (error) {
      if (attempt === attempts) throw error
      await sleep(500 * attempt)
    }
  }
  return null
}

async function waybackTimestamp(file) {
  mkdirSync(CDX_CACHE, { recursive: true })
  const cacheName = file.replace(/[^a-z0-9.-]+/gi, '_')
  const cacheFile = join(CDX_CACHE, `${cacheName}.json`)
  if (!FORCE && existsSync(cacheFile)) {
    return JSON.parse(readFileSync(cacheFile, 'utf8'))
  }
  const target = `design-research.be/by-womxn/fonts/${file}`
  const url = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(target)}&output=json&filter=statuscode:200&fl=timestamp&limit=-1`
  const response = await fetch(url, { headers: { 'user-agent': USER_AGENT } })
  if (!response.ok) throw new Error(`CDX ${response.status}`)
  const rows = await response.json().catch(() => [])
  const timestamps = rows.slice(1).map((row) => row[0])
  const latest = timestamps.sort().at(-1) ?? null
  writeFileSync(cacheFile, JSON.stringify(latest))
  return latest
}

async function download(file) {
  const target = join(FONT_DIR, file)
  if (!FORCE && isFontFile(target)) return { file, source: 'cached' }

  const fromGitLab = await fetchBinary(GITLAB_RAW + file).catch(() => null)
  if (fromGitLab) {
    writeFont(file, fromGitLab)
    return { file, source: 'gitlab' }
  }

  const timestamp = await waybackTimestamp(file)
  if (timestamp) {
    const url = `https://web.archive.org/web/${timestamp}id_/${LIVE}${file}`
    const fromArchive = await fetchBinary(url).catch(() => null)
    if (fromArchive) {
      writeFont(file, fromArchive)
      return { file, source: `wayback@${timestamp}` }
    }
  }

  return { file, source: 'missing' }
}

async function main() {
  mkdirSync(FONT_DIR, { recursive: true })
  console.log(`Fetching ${files.length} font files into public/fonts…`)

  const results = []
  let cursor = 0

  async function worker() {
    while (cursor < files.length) {
      const index = cursor
      cursor += 1
      const file = files[index]
      try {
        const result = await download(file)
        results.push(result)
        const label = result.source === 'missing' ? 'MISSING' : result.source
        console.log(`[${results.length}/${files.length}] ${label} ${file}`)
      } catch (error) {
        results.push({ file, source: `error: ${error.message}` })
        console.log(
          `[${results.length}/${files.length}] ERROR ${file}: ${error.message}`,
        )
      }
      await sleep(150)
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  const missing = results.filter(
    (result) =>
      result.source === 'missing' || result.source.startsWith('error'),
  )
  mkdirSync(CACHE, { recursive: true })
  writeFileSync(
    join(CACHE, 'missing-fonts.txt'),
    `${missing.map((result) => `${result.file}\t${result.source}`).join('\n')}\n`,
  )

  const total = results.reduce((sum, result) => {
    const target = join(FONT_DIR, result.file)
    return sum + (isFontFile(target) ? statSync(target).size : 0)
  }, 0)

  console.log(
    `\nDone: ${files.length - missing.length}/${files.length} files, ${(total / 1024 / 1024).toFixed(1)} MB`,
  )
  if (missing.length) {
    console.log(
      `Missing ${missing.length}; see .cache/fonts-import/missing-fonts.txt`,
    )
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
