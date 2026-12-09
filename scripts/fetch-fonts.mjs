#!/usr/bin/env node
/**
 * Fetch the .woff2/.woff/.otf files referenced by src/data/fonts.json.
 *
 * The Wayback snapshot is the primary source because it contains the newer
 * entries; GitLab fills anything the archive lacks. curl is used instead of
 * fetch so downloads can force IPv6 (the archive throttles busy IPv4 ranges)
 * and retry on 429/5xx.
 *
 * Usage:
 *   npm run data:download           # resume: skips valid existing files
 *   npm run data:download -- --force
 */
import { execFile } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = join(ROOT, 'src/data/fonts.json')
const FONT_DIR = join(ROOT, 'public/fonts')
const CACHE = join(ROOT, '.cache/fonts-import')
const CDX_CACHE = join(CACHE, 'cdx')
const TMP_DIR = join(CACHE, 'tmp')
const GITLAB_RAW = 'https://gitlab.com/lfurter/by-womxn/-/raw/master/fonts/'
const LIVE = 'https://www.design-research.be/by-womxn/fonts/'
const WAYBACK_TS = '20230513143705'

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

const MAGIC = ['wOF2', 'wOFF', 'OTTO', 'true']

function isFontBuffer(buffer) {
  if (buffer.length < 4) return false
  const magic = buffer.subarray(0, 4).toString('latin1')
  return (
    MAGIC.includes(magic) ||
    buffer.subarray(0, 4).equals(Buffer.from([0, 1, 0, 0]))
  )
}

function isFontFile(path) {
  return existsSync(path) && isFontBuffer(readFileSync(path))
}

function writeFont(file, buffer) {
  const target = join(FONT_DIR, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, buffer)
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function curlBuffer(url, cacheFile) {
  mkdirSync(TMP_DIR, { recursive: true })
  const tmp = join(
    TMP_DIR,
    `${process.pid}-${Math.random().toString(36).slice(2)}.bin`,
  )
  const args = [
    '-6',
    '-sL',
    '--compressed',
    '--retry',
    '5',
    '--retry-delay',
    '3',
    '--retry-all-errors',
    '--max-time',
    '120',
    '-o',
    tmp,
    '-w',
    '%{http_code}',
    url,
  ]
  try {
    const { stdout } = await run('curl', args, { maxBuffer: 1024 * 1024 })
    const status = Number(stdout.trim())
    if (status !== 200 || !existsSync(tmp)) return null
    const buffer = readFileSync(tmp)
    if (!isFontBuffer(buffer)) return null
    if (cacheFile) {
      mkdirSync(dirname(cacheFile), { recursive: true })
      writeFileSync(cacheFile, buffer)
    }
    return buffer
  } finally {
    if (existsSync(tmp)) {
      try {
        await run('rm', ['-f', tmp])
      } catch {
        // ignore cleanup failures
      }
    }
  }
}

async function waybackTimestamp(file) {
  mkdirSync(CDX_CACHE, { recursive: true })
  const cacheFile = join(
    CDX_CACHE,
    `${file.replace(/[^a-z0-9.-]+/gi, '_')}.json`,
  )
  if (!FORCE && existsSync(cacheFile)) {
    return JSON.parse(readFileSync(cacheFile, 'utf8'))
  }
  const target = `design-research.be/by-womxn/fonts/${file}`
  const url = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(target)}&output=json&filter=statuscode:200&fl=timestamp&limit=-1`
  const { stdout } = await run('curl', [
    '-6',
    '-sL',
    '--compressed',
    '--retry',
    '5',
    '--retry-delay',
    '3',
    '-w',
    '\n%{http_code}',
    url,
  ])
  const [body, status] = stdout.split(/\n(?=\d{3}$)/)
  if (status?.trim() !== '200') return null
  const rows = JSON.parse(body)
  const latest = rows
    .slice(1)
    .map((row) => row[0])
    .sort()
    .at(-1)
  writeFileSync(cacheFile, JSON.stringify(latest ?? null))
  return latest ?? null
}

async function download(file) {
  const target = join(FONT_DIR, file)
  if (!FORCE && isFontFile(target)) return { file, source: 'cached' }

  const direct = await curlBuffer(
    `https://web.archive.org/web/${WAYBACK_TS}id_/${LIVE}${file}`,
  ).catch(() => null)
  if (direct) {
    writeFont(file, direct)
    return { file, source: `wayback@${WAYBACK_TS}` }
  }

  const timestamp = await waybackTimestamp(file)
  if (timestamp) {
    const fromArchive = await curlBuffer(
      `https://web.archive.org/web/${timestamp}id_/${LIVE}${file}`,
    ).catch(() => null)
    if (fromArchive) {
      writeFont(file, fromArchive)
      return { file, source: `wayback@${timestamp}` }
    }
  }

  const fromGitLab = await curlBuffer(GITLAB_RAW + file).catch(() => null)
  if (fromGitLab) {
    writeFont(file, fromGitLab)
    return { file, source: 'gitlab' }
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
      await sleep(200)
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
