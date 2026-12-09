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
const EXPECTED_RECORDS = 101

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
  if (!font.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(font.id))
    fail(`${label}: invalid id`)
  if (ids.has(font.id)) fail(`${label}: duplicate id`)
  ids.add(font.id)

  if (!font.name?.trim()) fail(`${label}: empty name`)
  if (!Array.isArray(font.designers) || font.designers.length === 0)
    fail(`${label}: no designers`)
  if (!font.description?.trim()) fail(`${label}: empty description`)
  if (font.status !== 'published' && font.status !== 'placeholder')
    fail(`${label}: invalid status`)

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

  if (
    !font.assetsPending &&
    (!Array.isArray(font.faces) || font.faces.length === 0)
  ) {
    fail(`${label}: no font faces`)
  }

  for (const face of font.faces ?? []) {
    faceCount += 1
    if (!face.family?.trim()) fail(`${label}: face without family`)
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
    if (!['normal', 'italic'].includes(face.style))
      fail(`${label}: invalid style for ${face.file}`)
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

console.log(`Records: ${data.length}`)
console.log(`Faces: ${faceCount} (${files.size} unique files)`)
console.log(`Assets: ${SKIP_ASSETS ? 'not checked' : 'checked'}`)

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exitCode = 1
} else {
  console.log('Font data is valid.')
}
