#!/usr/bin/env node
/**
 * Validate src/data/fonts.json.
 *
 * Usage:
 *   npm run data:validate               # also checks public/fonts files
 *   npm run data:validate -- --skip-assets
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = join(ROOT, 'src/data/fonts.json')
const FONT_DIR = join(ROOT, 'public/fonts')
const SKIP_ASSETS = process.argv.includes('--skip-assets')
const EXPECTED_RECORDS = 93
const CATEGORIES = new Set([
  'serif',
  'sans',
  'display',
  'script',
  'slab',
  'mono',
])
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const LICENSE_ID = /^[A-Za-z0-9.+-]+$/

const errors = []
const warn = (message) => console.warn(`  warning: ${message}`)
const fail = (message) => errors.push(message)

const data = JSON.parse(readFileSync(DATA_FILE, 'utf8'))
if (!Array.isArray(data)) fail('fonts.json must be an array')
if (data.length !== EXPECTED_RECORDS) {
  fail(`expected ${EXPECTED_RECORDS} records, found ${data.length}`)
}

const ids = new Set()
const files = new Set()
let faceCount = 0

for (const font of data) {
  const label = font.id ?? '(missing id)'
  if (!font.id || !SLUG.test(font.id)) fail(`${label}: invalid id`)
  if (ids.has(font.id)) fail(`${label}: duplicate id`)
  ids.add(font.id)

  if (!font.name?.trim()) fail(`${label}: empty name`)
  if (!Array.isArray(font.designers) || font.designers.length === 0)
    fail(`${label}: no designers`)
  if (!font.description?.trim()) fail(`${label}: empty description`)
  if (font.descriptionParts !== undefined) {
    if (
      !Array.isArray(font.descriptionParts) ||
      font.descriptionParts.length === 0
    ) {
      fail(`${label}: descriptionParts must be a non-empty array`)
    } else {
      if (
        font.descriptionParts.map((part) => part.text).join('') !==
        font.description
      ) {
        fail(`${label}: descriptionParts do not concatenate to description`)
      }
      for (const part of font.descriptionParts) {
        if (typeof part.text !== 'string' || !part.text)
          fail(`${label}: empty description part`)
        if (
          part.lang !== undefined &&
          !/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(part.lang)
        )
          fail(`${label}: invalid description language ${part.lang}`)
      }
    }
  }
  if (font.status !== 'published' && font.status !== 'placeholder')
    fail(`${label}: invalid status`)

  if (!CATEGORIES.has(font.category))
    fail(`${label}: invalid category ${font.category}`)
  if (!Array.isArray(font.scripts) || font.scripts.length === 0) {
    fail(`${label}: no scripts`)
  } else {
    if (new Set(font.scripts).size !== font.scripts.length)
      fail(`${label}: duplicate scripts`)
    for (const script of font.scripts) {
      if (!/^[A-Z][A-Za-z]+$/.test(script))
        fail(`${label}: invalid script ${script}`)
    }
  }
  if (!font.familyGroup || !SLUG.test(font.familyGroup))
    fail(`${label}: invalid familyGroup ${font.familyGroup}`)

  if (!Array.isArray(font.variableAxes)) {
    fail(`${label}: variableAxes must be an array`)
  } else {
    for (const axis of font.variableAxes) {
      if (!/^[a-z]{4}$/i.test(axis.tag))
        fail(`${label}: invalid axis tag ${axis.tag}`)
      if (![axis.min, axis.max, axis.default].every(Number.isFinite))
        fail(`${label}: invalid axis values for ${axis.tag}`)
      else if (axis.min > axis.default || axis.default > axis.max)
        fail(`${label}: axis ${axis.tag} default outside range`)
    }
  }

  for (const link of font.links ?? []) {
    try {
      const url = new URL(link.url)
      if (!['http:', 'https:'].includes(url.protocol))
        fail(`${label}: unsupported link protocol ${url.protocol}`)
    } catch {
      fail(`${label}: invalid link ${link.url}`)
    }
    if (link.url.includes('web.archive.org'))
      fail(`${label}: unresolved Wayback link`)
  }

  if (!font.license || typeof font.license !== 'object') {
    fail(`${label}: no license`)
  } else {
    if (!font.license.id?.trim()) {
      fail(`${label}: license without id`)
    } else if (!LICENSE_ID.test(font.license.id)) {
      fail(`${label}: invalid license id ${font.license.id}`)
    }
    if (!font.license.name?.trim()) fail(`${label}: license without name`)
    if (font.license.url !== undefined) {
      try {
        const url = new URL(font.license.url)
        if (!['http:', 'https:'].includes(url.protocol))
          fail(`${label}: unsupported license protocol ${url.protocol}`)
      } catch {
        fail(`${label}: invalid license url ${font.license.url}`)
      }
    }
  }

  if (
    !font.assetsPending &&
    (!Array.isArray(font.faces) || font.faces.length === 0)
  ) {
    fail(`${label}: no font faces`)
  }
  if (
    font.variableAxes.some((axis) => axis.max > axis.min) &&
    !font.faces?.some((face) => face.variable)
  ) {
    fail(`${label}: variable axes recorded but no variable face vendored`)
  }

  for (const face of font.faces ?? []) {
    faceCount += 1
    if (!face.family?.trim()) fail(`${label}: face without family`)
    if (
      face.label !== undefined &&
      (typeof face.label !== 'string' || !face.label.trim())
    ) {
      fail(`${label}: invalid label for ${face.file}`)
    }
    if (!face.file || face.file.includes('..') || face.file.startsWith('/')) {
      fail(`${label}: unsafe face path ${face.file}`)
      continue
    }
    if (/\.(woff2?|otf|ttf)$/i.test(face.file) === false)
      fail(`${label}: unsupported font extension ${face.file}`)
    if (
      !Number.isInteger(face.weight) ||
      face.weight < 100 ||
      face.weight > 900
    ) {
      fail(`${label}: invalid weight for ${face.file}`)
    }
    if (face.weightRange !== undefined) {
      if (
        !Array.isArray(face.weightRange) ||
        face.weightRange.length !== 2 ||
        !face.weightRange.every(
          (value) => Number.isInteger(value) && value >= 100 && value <= 900,
        ) ||
        face.weightRange[0] > face.weightRange[1]
      ) {
        fail(`${label}: invalid weight range for ${face.file}`)
      }
    }
    if (face.variable !== undefined && typeof face.variable !== 'boolean') {
      fail(`${label}: invalid variable flag for ${face.file}`)
    }
    const hasWeightAxis = font.variableAxes?.some(
      (axis) => axis.tag === 'wght' && axis.max > axis.min,
    )
    if (face.variable && hasWeightAxis && !face.weightRange) {
      fail(`${label}: variable face ${face.file} needs a weight range`)
    }
    if (!['normal', 'italic'].includes(face.style))
      fail(`${label}: invalid style for ${face.file}`)
    if (
      face.variant !== undefined &&
      !['normal', 'small-caps'].includes(face.variant)
    ) {
      fail(`${label}: invalid variant for ${face.file}`)
    }
    files.add(face.file)

    if (!SKIP_ASSETS) {
      const path = join(FONT_DIR, face.file)
      if (!existsSync(path)) {
        fail(`${label}: missing file public/fonts/${face.file}`)
        continue
      }
      const buffer = readFileSync(path)
      const magic = buffer.subarray(0, 4).toString('latin1')
      if (
        !['wOF2', 'wOFF', 'OTTO', 'true', '\u0000\u0001\u0000\u0000'].includes(
          magic,
        )
      ) {
        fail(`${label}: ${face.file} is not a font file`)
      }
    }
  }
}

for (const font of data.filter((record) => record.assetsPending)) {
  warn(`${font.id}: assets pending`)
}

if (!SKIP_ASSETS) {
  const oflPath = join(FONT_DIR, 'OFL.txt')
  const oflText = existsSync(oflPath) ? readFileSync(oflPath, 'utf8') : ''
  if (!oflText) {
    fail('missing public/fonts/OFL.txt')
  } else {
    if (!oflText.includes('SIL OPEN FONT LICENSE Version 1.1')) {
      fail('public/fonts/OFL.txt: missing the OFL text')
    }
    for (const font of data.filter(
      (record) => record.license?.id === 'OFL-1.1',
    )) {
      if (!oflText.includes(font.name)) {
        fail(`${font.id}: missing copyright notice in public/fonts/OFL.txt`)
      }
    }
  }

  if (
    data.some((record) => record.license?.id === 'GPL-2.0-with-font-exception')
  ) {
    const gplPath = join(FONT_DIR, 'NotCourierSans-GPL-2.0.txt')
    const gplText = existsSync(gplPath) ? readFileSync(gplPath, 'utf8') : ''
    if (!gplText) {
      fail('missing public/fonts/NotCourierSans-GPL-2.0.txt')
    } else if (!gplText.includes('GNU GENERAL PUBLIC LICENSE')) {
      fail('public/fonts/NotCourierSans-GPL-2.0.txt: missing the GPL text')
    }
  }
}

const familyGroups = new Set(data.map((font) => font.familyGroup))
const categoryCounts = {}
const licenseCounts = {}
for (const font of data) {
  categoryCounts[font.category] = (categoryCounts[font.category] ?? 0) + 1
  const license = font.license?.id ?? '(none)'
  licenseCounts[license] = (licenseCounts[license] ?? 0) + 1
}

console.log(`Records: ${data.length} (${familyGroups.size} families)`)
console.log(
  `Categories: ${Object.entries(categoryCounts)
    .map(([category, count]) => `${category} ${count}`)
    .join(', ')}`,
)
console.log(
  `Licenses: ${Object.entries(licenseCounts)
    .map(([license, count]) => `${license} ${count}`)
    .join(', ')}`,
)
console.log(`Faces: ${faceCount} (${files.size} unique files)`)
console.log(`Assets: ${SKIP_ASSETS ? 'not checked' : 'checked'}`)

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exitCode = 1
} else {
  console.log('Font data is valid.')
}
