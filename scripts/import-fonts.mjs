#!/usr/bin/env node
/**
 * Import the Badass Libre Fonts by Womxn catalogue.
 *
 * Sources:
 *   - GitLab: https://gitlab.com/lfurter/by-womxn (metadata + most font files)
 *   - Wayback snapshot 20260106162833 (newer entries + the rest of the fonts)
 *
 * Usage:
 *   npm run data:import          # metadata + generated @font-face CSS
 *   npm run data:import -- --refresh   # ignore the local .cache
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'node-html-parser'
import {
  familyStem,
  idFromSlug,
  inferStyle,
  inferVariant,
  inferWeight,
  normaliseFamily,
  parseCredits,
} from './lib/import-helpers.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CACHE = join(ROOT, '.cache/fonts-import')
const DATA_FILE = join(ROOT, 'src/data/fonts.json')
const CSS_FILE = join(ROOT, 'src/styles/font-faces.css')
const OVERRIDES_FILE = join(ROOT, 'scripts/data/font-overrides.json')
const ENRICHMENT_FILE = join(ROOT, 'scripts/data/font-enrichment.json')

const SITE = 'https://www.design-research.be/by-womxn/'
const WAYBACK = 'https://web.archive.org/web/20260106162833id_/'
const GITLAB_RAW = 'https://gitlab.com/lfurter/by-womxn/-/raw/master/'

const args = new Set(process.argv.slice(2))
const REFRESH = args.has('--refresh')

const USER_AGENT = 'libre-fonts-by-women-data-import/1.0'

async function fetchText(url, cacheName) {
  if (!REFRESH && cacheName) {
    const cached = join(CACHE, cacheName)
    if (existsSync(cached)) return readFileSync(cached, 'utf8')
  }
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT },
    redirect: 'follow',
  })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  const text = await response.text()
  if (cacheName) {
    mkdirSync(CACHE, { recursive: true })
    writeFileSync(join(CACHE, cacheName), text)
  }
  return text
}

function clean(text) {
  return text
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim()
}

const GOOGLE_CATEGORIES = {
  Serif: 'serif',
  'Sans Serif': 'sans',
  Display: 'display',
  Handwriting: 'script',
  Monospace: 'mono',
}

const SUBSET_SCRIPTS = {
  arabic: 'Arabic',
  bengali: 'Bengali',
  cyrillic: 'Cyrillic',
  'cyrillic-ext': 'Cyrillic',
  devanagari: 'Devanagari',
  greek: 'Greek',
  'greek-ext': 'Greek',
  gujarati: 'Gujarati',
  gurmukhi: 'Gurmukhi',
  hebrew: 'Hebrew',
  kannada: 'Kannada',
  khmer: 'Khmer',
  lao: 'Lao',
  latin: 'Latin',
  'latin-ext': 'Latin',
  malayalam: 'Malayalam',
  myanmar: 'Myanmar',
  oriya: 'Odia',
  sinhala: 'Sinhala',
  tamil: 'Tamil',
  telugu: 'Telugu',
  thai: 'Thai',
  tibetan: 'Tibetan',
  vietnamese: 'Latin',
}

function scriptsFromSubsets(subsets = []) {
  const scripts = new Set()
  for (const subset of subsets) {
    const script = SUBSET_SCRIPTS[subset]
    if (script) scripts.add(script)
  }
  if (scripts.size === 0) scripts.add('Latin')
  return [...scripts].sort((a, b) =>
    a === 'Latin' ? -1 : b === 'Latin' ? 1 : a.localeCompare(b),
  )
}

function axesFromGoogle(axes = []) {
  return axes.map((axis) => ({
    tag: axis.tag,
    min: axis.min,
    max: axis.max,
    default: axis.defaultValue,
  }))
}

function parseEntries(html) {
  const root = parse(html)
  const blocks = root.querySelectorAll('.font')
  const entries = new Map()

  for (const block of blocks) {
    const classes = (block.getAttribute('class') ?? '')
      .split(/\s+/)
      .filter(Boolean)
    const slug = classes.find((token) => token !== 'font')
    if (!slug) continue
    const isNote = classes.includes('weights') || classes.includes('styles')
    const text = clean(block.textContent)
    if (!text || slug === 'styles' || isNote) continue

    if (entries.has(slug)) continue

    const links = block.querySelectorAll('a').flatMap((anchor) => {
      const href = anchor.getAttribute('href')
      if (!href) return []
      const icon = anchor.querySelector('img')?.getAttribute('src') ?? ''
      return [
        {
          kind: icon.includes('info-fonte') ? 'info' : 'download',
          url: new URL(href, SITE).href,
        },
      ]
    })

    entries.set(slug, {
      sourceSlug: slug,
      description: text,
      links,
    })
  }

  return { entries }
}

function parseCssFamilyMap(css) {
  const map = new Map()
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const family = match[2].match(/font-family\s*:\s*([^;]+)/)?.[1]
    if (!family) continue
    for (const selector of match[1].split(',')) {
      const className = selector.trim().match(/^\.([a-zA-Z0-9_-]+)$/)?.[1]
      if (className) map.set(className, family.trim().replace(/["']/g, ''))
    }
  }
  return map
}

function parseFaces(css) {
  const faces = []
  for (const match of css.matchAll(/@font-face\s*\{([\s\S]*?)\}/g)) {
    const body = match[1]
    const family = body
      .match(/font-family\s*:\s*([^;]+)/)?.[1]
      ?.trim()
      .replace(/["']/g, '')
    const src = body.match(/src\s*:\s*([^;]+)/)?.[1] ?? ''
    const urls = [...src.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map(
      (item) => item[2],
    )
    const file = urls.find((url) => /\.woff2?($|\?)/i.test(url)) ?? urls[0]
    if (!family || !file) continue
    const variant = inferVariant(family, file)
    faces.push({
      family,
      file: file.replace(/^\.?\//, ''),
      weight: inferWeight(family, file, body),
      style: inferStyle(family, file, body),
      ...(variant ? { variant } : {}),
    })
  }
  return faces
}

function splitDescription(description, spec, id) {
  if (!spec) return undefined
  const index = description.indexOf(spec.through)
  if (index === -1) {
    throw new Error(
      `${id}: descriptionLanguage marker not found in description: ${spec.through}`,
    )
  }
  const cut = index + spec.through.length
  const parts = [{ text: description.slice(0, cut), lang: spec.lang }]
  if (cut < description.length) parts.push({ text: description.slice(cut) })
  return parts
}

function main() {
  console.log('Reading archived sources…')
  if (!existsSync(CACHE)) mkdirSync(CACHE, { recursive: true })
  mkdirSync(join(ROOT, 'src/data'), { recursive: true })
  mkdirSync(join(ROOT, 'src/styles'), { recursive: true })

  return Promise.all([
    fetchText(WAYBACK, 'archive-index.html'),
    fetchText(`${WAYBACK}fonts/fonts.css?v=9`, 'archive-fonts.css'),
    fetchText(`${WAYBACK}site-base.css?v=9`, 'archive-site-base.css'),
    fetchText(`${GITLAB_RAW}index.html`, 'gitlab-index.html'),
    fetchText(`${GITLAB_RAW}fonts/fonts.css`, 'gitlab-fonts.css'),
    fetchText(`${GITLAB_RAW}site-base.css`, 'gitlab-site-base.css'),
  ]).then(async (responses) => {
    const [archiveHtml, archiveFontsCss, archiveBaseCss, gitlabHtml] = responses
    const googleMetadataJson = await fetchText(
      'https://fonts.google.com/metadata/fonts',
      'google-fonts-metadata.json',
    )
    const archive = parseEntries(archiveHtml)
    const gitlab = parseEntries(gitlabHtml)
    const overrides = existsSync(OVERRIDES_FILE)
      ? JSON.parse(readFileSync(OVERRIDES_FILE, 'utf8'))
      : {}
    const enrichment = existsSync(ENRICHMENT_FILE)
      ? JSON.parse(readFileSync(ENRICHMENT_FILE, 'utf8'))
      : {}
    const googleFamilies = new Map(
      (JSON.parse(googleMetadataJson).familyMetadataList ?? []).map(
        (family) => [family.family.toLowerCase(), family],
      ),
    )
    const skip = new Set(overrides.skipSlugs ?? [])
    const idOverrides = overrides.idOverrides ?? {}

    // The archived page is newer; GitLab only fills entries it still has.
    const merged = new Map(archive.entries)
    for (const [slug, entry] of gitlab.entries) {
      if (!merged.has(slug) && !skip.has(slug)) merged.set(slug, entry)
    }
    for (const slug of skip) merged.delete(slug)
    for (const slug of Object.keys(idOverrides)) {
      if (!merged.has(slug)) {
        throw new Error(`idOverrides references unknown source slug: ${slug}`)
      }
    }

    const familyMap = new Map([
      ...parseCssFamilyMap(
        readFileSync(join(CACHE, 'gitlab-site-base.css'), 'utf8'),
      ),
      ...parseCssFamilyMap(archiveBaseCss),
    ])
    const faces = parseFaces(archiveFontsCss)
    const overridesById = overrides.fonts ?? {}

    const records = []
    for (const [slug, entry] of merged) {
      const id = idFromSlug(slug, idOverrides)
      const override = overridesById[id] ?? {}
      const credits = parseCredits(entry.description)
      const name = override.name ?? credits.name
      const google = googleFamilies.get(name.toLowerCase())
      const specimenFamily =
        override.specimenFamily ?? familyMap.get(slug) ?? null

      const record = {
        id,
        sourceSlug: slug,
        name,
        project: override.project,
        designers: override.designers ?? credits.designers,
        category:
          enrichment.categories?.[id] ??
          GOOGLE_CATEGORIES[google?.category] ??
          null,
        scripts:
          enrichment.scripts?.[id] ?? scriptsFromSubsets(google?.subsets),
        familyGroup: enrichment.familyGroups?.[id] ?? id,
        description: entry.description,
        descriptionParts: splitDescription(
          entry.description,
          override.descriptionLanguage,
          id,
        ),
        specimenFamily: specimenFamily ?? undefined,
        links: entry.links,
        faces: override.faces ?? [],
        variableAxes:
          enrichment.variableAxes?.[id] ?? axesFromGoogle(google?.axes),
        license: override.license ?? null,
        status: override.status ?? 'published',
        assetsPending: override.assetsPending ?? false,
        sourceUrl: SITE,
      }
      records.push(record)
    }

    // Associate @font-face declarations with catalogue entries.
    const unmatchedFaces = []
    for (const face of faces) {
      const normalised = normaliseFamily(face.family)
      let winner = null
      let winnerLength = 0
      for (const record of records) {
        const overridePrefixes = overridesById[record.id]?.facePrefixes
        const prefixes = overridePrefixes?.length
          ? overridePrefixes
          : [
              record.specimenFamily
                ? familyStem(record.specimenFamily)
                : normaliseFamily(record.id),
            ]
        for (const prefix of prefixes) {
          const needle = normaliseFamily(prefix)
          if (needle.length < 3 || !normalised.startsWith(needle)) continue
          if (needle.length > winnerLength) {
            winner = record
            winnerLength = needle.length
          }
        }
      }
      if (!winner) {
        unmatchedFaces.push(face)
        continue
      }
      if (overridesById[winner.id]?.skipArchivedFaces) continue
      const existing = winner.faces.find((item) => item.file === face.file)
      if (!existing) {
        winner.faces.push({
          family: face.family,
          file: face.file,
          weight: face.weight,
          style: face.style,
          ...(face.variant ? { variant: face.variant } : {}),
        })
      }
    }

    // Record the CSS family even when its file lives outside fonts.css.
    for (const record of records) {
      const faceLabels = overridesById[record.id]?.faceLabels
      if (faceLabels) {
        for (const family of Object.keys(faceLabels)) {
          if (!record.faces.some((face) => face.family === family)) {
            throw new Error(
              `${record.id}: faceLabels references unknown family: ${family}`,
            )
          }
        }
        for (const face of record.faces) {
          const label = faceLabels[face.family]
          if (label) face.label = label
        }
      }
      record.faces.sort(
        (a, b) => a.weight - b.weight || a.style.localeCompare(b.style),
      )
    }

    // Report for curation.
    const familyGroups = new Set(records.map((record) => record.familyGroup))
    const categoryCounts = {}
    for (const record of records) {
      const category = record.category ?? '(missing)'
      categoryCounts[category] = (categoryCounts[category] ?? 0) + 1
    }
    console.log(`Entries: ${records.length} (${familyGroups.size} families)`)
    console.log(
      `Categories: ${Object.entries(categoryCounts)
        .map(([category, count]) => `${category} ${count}`)
        .join(', ')}`,
    )
    const noDesigners = records.filter(
      (record) => record.designers.length === 0,
    )
    const noFaces = records.filter((record) => record.faces.length === 0)
    console.log(
      `Without designers (${noDesigners.length}): ${noDesigners.map((r) => r.id).join(', ')}`,
    )
    console.log(
      `Without faces (${noFaces.length}): ${noFaces.map((r) => r.id).join(', ')}`,
    )
    const noCategory = records.filter((record) => !record.category)
    console.log(
      `Without category (${noCategory.length}): ${noCategory.map((r) => r.id).join(', ')}`,
    )
    console.log(
      `Unmatched @font-face families (${unmatchedFaces.length}): ${unmatchedFaces
        .map((face) => face.family)
        .join(', ')}`,
    )

    writeFileSync(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`)
    const usedFiles = new Set(
      records.flatMap((record) => record.faces.map((face) => face.file)),
    )
    const cssFaces = faces.filter((face) => usedFiles.has(face.file))
    const cssFiles = new Set(cssFaces.map((face) => face.file))
    for (const face of records.flatMap((record) => record.faces)) {
      if (cssFiles.has(face.file)) continue
      cssFiles.add(face.file)
      cssFaces.push(face)
    }

    writeFileSync(
      CSS_FILE,
      `/* Generated by scripts/import-fonts.mjs — do not edit by hand. */\n${cssFaces
        .map(
          (face) =>
            `@font-face {\n  font-family: '${face.family}';\n  src: url('/fonts/${face.file}') format('${face.file.endsWith('.woff2') ? 'woff2' : face.file.endsWith('.woff') ? 'woff' : 'opentype'}');\n  font-weight: ${face.weightRange ? `${face.weightRange[0]} ${face.weightRange[1]}` : face.weight};\n  font-style: ${face.style};\n  font-display: swap;\n}`,
        )
        .join('\n\n')}\n`,
    )
    try {
      execFileSync(
        'npx',
        ['--no-install', 'prettier', '--write', DATA_FILE, CSS_FILE],
        { cwd: ROOT, stdio: 'ignore' },
      )
    } catch {
      console.warn(
        'Prettier unavailable; generated files were left unformatted.',
      )
    }

    console.log(`Wrote ${DATA_FILE}`)
    console.log(`Wrote ${CSS_FILE}`)
  })
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
