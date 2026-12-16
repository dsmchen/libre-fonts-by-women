#!/usr/bin/env node
/**
 * Check the static export in out/ after `npm run build`.
 *
 * Verifies the shipped pages, internal links, vendored fonts, license files,
 * sitemap and attribution. Reads only out/ and the dataset, so it catches
 * anything the build drops or rewrites.
 *
 * Usage:
 *   npm run check:export
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'node-html-parser'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'out')
const PUBLIC_FONT_DIR = join(ROOT, 'public/fonts')
const DATA_FILE = join(ROOT, 'src/data/fonts.json')
const OFL_FILE = 'OFL.txt'
const GPL_FILE = 'NotCourierSans-GPL-2.0.txt'
const GPL_LICENSE = 'GPL-2.0-with-font-exception'
const ATTRIBUTION = 'Badass Libre Fonts by Womxn'
const FONT_EXTENSIONS = new Set(['.otf', '.ttf', '.woff', '.woff2'])

const errors = []
const fail = (message) => errors.push(message)

if (!existsSync(join(OUT_DIR, 'index.html'))) {
  console.error('  missing out/index.html — run `npm run build` first')
  process.exit(1)
}

const data = JSON.parse(readFileSync(DATA_FILE, 'utf8'))
const oflFonts = data.filter((font) => font.license?.id === 'OFL-1.1')
const gplFonts = data.filter((font) => font.license?.id === GPL_LICENSE)
const published = data.filter((font) => font.status === 'published')

/** @param {string} path */
const exists = (path) => existsSync(path)

/** @param {string} path */
const read = (path) => readFileSync(path, 'utf8')

/**
 * Walk a directory and return file paths relative to it.
 *
 * @param {string} directory
 * @param {string} [prefix]
 * @returns {string[]}
 */
function walk(directory, prefix = '') {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    const name = prefix ? `${prefix}/${entry.name}` : entry.name
    return entry.isDirectory() ? walk(path, name) : [name]
  })
}

// Pages and files the export must contain.
for (const page of [
  'index.html',
  'credits/index.html',
  '404.html',
  'sitemap.xml',
  'robots.txt',
  'og.png',
]) {
  if (!exists(join(OUT_DIR, page))) fail(`missing out/${page}`)
}
for (const font of data) {
  if (!exists(join(OUT_DIR, 'fonts', font.id, 'index.html'))) {
    fail(`missing page out/fonts/${font.id}/index.html`)
  }
}

// The Open Graph image is a 1200×630 PNG.
const ogPath = join(OUT_DIR, 'og.png')
if (exists(ogPath)) {
  const png = readFileSync(ogPath)
  const signature = png.subarray(0, 8).toString('hex')
  if (signature !== '89504e470d0a1a0a') {
    fail('out/og.png: not a PNG')
  } else {
    const width = png.readUInt32BE(16)
    const height = png.readUInt32BE(20)
    if (width !== 1200 || height !== 630) {
      fail(`out/og.png: expected 1200x630, found ${width}x${height}`)
    }
  }
}

// License texts ship verbatim beside the fonts.
const licenseFiles = [OFL_FILE, ...(gplFonts.length > 0 ? [GPL_FILE] : [])]
for (const file of licenseFiles) {
  const exported = join(OUT_DIR, 'fonts', file)
  if (!exists(exported)) {
    fail(`missing out/fonts/${file}`)
  } else if (
    !readFileSync(join(PUBLIC_FONT_DIR, file)).equals(readFileSync(exported))
  ) {
    fail(`out/fonts/${file} differs from public/fonts/${file}`)
  }
}

const oflPath = join(OUT_DIR, 'fonts', OFL_FILE)
if (exists(oflPath)) {
  const oflText = read(oflPath)
  if (!oflText.includes('SIL OPEN FONT LICENSE Version 1.1')) {
    fail(`out/fonts/${OFL_FILE}: missing the OFL text`)
  }
  for (const font of oflFonts) {
    if (!oflText.includes(font.name)) {
      fail(`out/fonts/${OFL_FILE}: missing the notice for ${font.id}`)
    }
  }
}

const gplPath = join(OUT_DIR, 'fonts', GPL_FILE)
if (gplFonts.length > 0 && exists(gplPath)) {
  const gplText = read(gplPath)
  if (!gplText.includes('GNU GENERAL PUBLIC LICENSE')) {
    fail(`out/fonts/${GPL_FILE}: missing the GPL text`)
  }
  for (const font of gplFonts) {
    if (!gplText.includes(font.name)) {
      fail(`out/fonts/${GPL_FILE}: missing the notice for ${font.id}`)
    }
  }
}

// Every @font-face file is exported, and nothing else is.
const fontFiles = new Set(
  walk(join(OUT_DIR, 'fonts')).filter((file) =>
    FONT_EXTENSIONS.has(file.slice(file.lastIndexOf('.'))),
  ),
)
const faces = new Set(
  data.flatMap((font) => font.faces.map((face) => face.file)),
)
for (const face of faces) {
  if (!fontFiles.has(face)) fail(`missing font file out/fonts/${face}`)
}
for (const file of fontFiles) {
  if (!faces.has(file)) fail(`unreferenced font file out/fonts/${file}`)
}

// Internal links resolve to a file in the export.
/**
 * @param {string} href
 * @returns {string | null}
 */
function resolveLink(href) {
  const path = decodeURIComponent(href.split('#')[0].split('?')[0])
  if (!path.startsWith('/') || path.startsWith('//')) return null
  const target = path.replace(/^\/+/, '')
  const candidates =
    target === ''
      ? ['index.html']
      : [target, join(target, 'index.html'), `${target}.html`]
  return (
    candidates.find((candidate) => exists(join(OUT_DIR, candidate))) ?? null
  )
}

const htmlFiles = walk(OUT_DIR)
  .filter((file) => file.endsWith('.html') && !file.startsWith('_next/'))
  .sort()

let linkCount = 0
for (const file of htmlFiles) {
  const html = read(join(OUT_DIR, file))
  const root = parse(html)

  if (!html.includes(ATTRIBUTION)) {
    fail(`out/${file}: missing the attribution "${ATTRIBUTION}"`)
  }
  if (!html.includes('property="og:image"') || !html.includes('/og.png')) {
    fail(`out/${file}: missing the Open Graph image`)
  }

  const links = [
    ...root
      .querySelectorAll('a[href]')
      .map((node) => node.getAttribute('href')),
    ...root
      .querySelectorAll('link[href]')
      .map((node) => node.getAttribute('href')),
    ...root
      .querySelectorAll('script[src]')
      .map((node) => node.getAttribute('src')),
    ...root
      .querySelectorAll('img[src]')
      .map((node) => node.getAttribute('src')),
  ].filter(Boolean)

  for (const href of links) {
    const internal = href.startsWith('/') && !href.startsWith('//')
    if (internal) linkCount += 1
    if (internal && !resolveLink(href)) {
      fail(`out/${file}: broken link ${href}`)
    }
  }
}

// The sitemap lists every page the export ships.
const sitemapPaths = new Set()
let siteUrl = ''
const sitemapPath = join(OUT_DIR, 'sitemap.xml')
const robotsPath = join(OUT_DIR, 'robots.txt')
if (exists(sitemapPath) && exists(robotsPath)) {
  const sitemap = read(sitemapPath)
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  )
  const expectedPaths = new Set([
    '/',
    '/credits/',
    ...published.map((font) => `/fonts/${font.id}/`),
  ])
  for (const loc of locs) {
    try {
      const url = new URL(loc)
      siteUrl ||= url.origin
      sitemapPaths.add(url.pathname)
    } catch {
      fail(`sitemap.xml: invalid URL ${loc}`)
    }
  }
  for (const path of expectedPaths) {
    if (!sitemapPaths.has(path)) fail(`sitemap.xml: missing ${path}`)
  }
  for (const path of sitemapPaths) {
    if (!expectedPaths.has(path)) fail(`sitemap.xml: unexpected ${path}`)
  }
  const robots = read(robotsPath)
  if (siteUrl && !robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) {
    fail(`robots.txt: expected "Sitemap: ${siteUrl}/sitemap.xml"`)
  }
}

const size = (file) => {
  const path = join(OUT_DIR, 'fonts', file)
  if (!exists(path)) return 'missing'
  return `${(statSync(path).size / 1024).toFixed(1)} kB`
}
console.log(`Pages: ${htmlFiles.length} (${published.length} font records)`)
console.log(`Links: ${linkCount} internal links checked`)
console.log(`Fonts: ${fontFiles.size} files, ${faces.size} referenced`)
console.log(
  `Licenses: ${licenseFiles.map((file) => `${file} ${size(file)}`).join(', ')}`,
)
console.log(`Sitemap: ${sitemapPaths.size} URLs for ${siteUrl}`)

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exitCode = 1
} else {
  console.log('Export is valid.')
}
