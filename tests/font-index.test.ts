import { expect, test } from 'vitest'
import {
  compareFonts,
  fold,
  getScriptOptions,
  searchText,
} from '../src/lib/font-index.ts'
import type { FontIndexEntry } from '../src/lib/font-index.ts'

function entry(
  overrides: Partial<FontIndexEntry> & { name: string },
): FontIndexEntry {
  return {
    id: overrides.name.toLowerCase(),
    designers: [],
    description: '',
    category: 'sans',
    scripts: ['Latin'],
    ...overrides,
  }
}

test('fold lowercases and strips diacritics', () => {
  expect(fold('Ácrata')).toBe('acrata')
  expect(fold('ÉSAD Valence')).toBe('esad valence')
  expect(fold('Yaldevi')).toBe('yaldevi')
})

test('fold is idempotent', () => {
  expect(fold(fold('ÁÉÍÓÚÑ'))).toBe(fold('ÁÉÍÓÚÑ'))
})

test('searchText covers name, designers, description, project and scripts', () => {
  const font = entry({
    name: 'Ácrata',
    designers: ['Aspacia Kusulas', 'Sandra Morales'],
    description: 'Typographie dessinée au Mexique.',
    project: 'Torneo 2020',
    category: 'serif',
    scripts: ['Latin', 'Cyrillic'],
  })

  const text = searchText(font)
  expect(text).toContain('acrata')
  expect(text).toContain('aspacia kusulas')
  expect(text).toContain('typographie dessinee au mexique')
  expect(text).toContain('torneo 2020')
  expect(text).toContain('cyrillic')
})

test('searchText works without a project', () => {
  const font = entry({
    name: 'Bitter',
    designers: ['Sol Matas'],
    description: 'A slab serif for text.',
  })

  expect(searchText(font)).toContain('bitter')
  expect(searchText(font)).not.toContain('undefined')
})

test('compareFonts sorts by name', () => {
  const a = entry({ name: 'Ácrata' })
  const b = entry({ name: 'Bitter' })

  expect(compareFonts(a, b, 'name')).toBeLessThan(0)
  expect(compareFonts(b, a, 'name')).toBeGreaterThan(0)
  expect(compareFonts(a, a, 'name')).toBe(0)
})

test('compareFonts reverses the order for name-desc', () => {
  const a = entry({ name: 'Ácrata' })
  const b = entry({ name: 'Bitter' })

  expect(compareFonts(a, b, 'name-desc')).toBeGreaterThan(0)
  expect(compareFonts(b, a, 'name-desc')).toBeLessThan(0)
})

test('compareFonts sorts by first designer and breaks ties by name', () => {
  const ana = entry({ name: 'Zarathustra', designers: ['Ana Sanfelippo'] })
  const bea = entry({ name: 'Almendra', designers: ['Bea'] })

  expect(compareFonts(ana, bea, 'designer')).toBeLessThan(0)
  expect(compareFonts(bea, ana, 'designer')).toBeGreaterThan(0)

  const anaA = entry({ name: 'Almendra', designers: ['Ana'] })
  const anaB = entry({ name: 'Bitter', designers: ['Ana'] })
  expect(compareFonts(anaA, anaB, 'designer')).toBeLessThan(0)
})

test('compareFonts treats a missing designer as an empty string', () => {
  const none = entry({ name: 'Anon', designers: [] })
  const bea = entry({ name: 'Almendra', designers: ['Bea'] })

  expect(compareFonts(none, bea, 'designer')).toBeLessThan(0)
})

test('getScriptOptions dedupes, sorts and keeps Latin first', () => {
  const fonts = [
    entry({ name: 'A', scripts: ['Latin', 'Cyrillic'] }),
    entry({ name: 'B', scripts: ['Devanagari', 'Latin'] }),
    entry({ name: 'C', scripts: ['Arabic'] }),
  ]

  expect(getScriptOptions(fonts)).toEqual([
    'Latin',
    'Arabic',
    'Cyrillic',
    'Devanagari',
  ])
})

test('getScriptOptions returns an empty list without fonts', () => {
  expect(getScriptOptions([])).toEqual([])
})
