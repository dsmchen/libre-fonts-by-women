#!/usr/bin/env node
/**
 * Generate public/sitemap.xml and public/robots.txt from src/data/fonts.json.
 * Runs before `next build`; safe to re-run.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveSiteUrl } from '../src/lib/site-url.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = join(ROOT, 'src/data/fonts.json')
const PUBLIC_DIR = join(ROOT, 'public')
const SITE_URL = resolveSiteUrl()
const IS_CI = Boolean(process.env.CI) && process.env.CI !== 'false'

if (SITE_URL === 'http://localhost:3000' && IS_CI) {
  throw new Error(
    'NEXT_PUBLIC_SITE_URL is required in CI (Vercel system URLs are detected automatically), e.g. https://example.com',
  )
}

try {
  const parsed = new URL(SITE_URL)
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error()
} catch {
  throw new Error(
    `NEXT_PUBLIC_SITE_URL must be an absolute http(s) URL, got "${SITE_URL}"`,
  )
}

const fonts = JSON.parse(readFileSync(DATA_FILE, 'utf8'))

const escapeXml = (value) =>
  value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case "'":
        return '&apos;'
      default:
        return '&quot;'
    }
  })

const urls = [
  { loc: `${SITE_URL}/`, priority: '1.0' },
  ...fonts
    .filter((font) => font.status === 'published')
    .map((font) => ({ loc: `${SITE_URL}/fonts/${font.id}/`, priority: '0.8' })),
  { loc: `${SITE_URL}/credits/`, priority: '0.4' },
]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, priority }) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <priority>${priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

mkdirSync(PUBLIC_DIR, { recursive: true })
writeFileSync(join(PUBLIC_DIR, 'sitemap.xml'), sitemap)
writeFileSync(join(PUBLIC_DIR, 'robots.txt'), robots)
console.log(`Wrote sitemap with ${urls.length} URLs for ${SITE_URL}`)
