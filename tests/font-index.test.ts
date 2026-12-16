import assert from 'node:assert/strict'
import test from 'node:test'
import { compareFonts, fold, getScriptOptions } from '../src/lib/font-index.ts'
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
  assert.equal(fold('Ácrata'), 'acrata')
  assert.equal(fold('ÉSAD Valence'), 'esad valence')
  assert.equal(fold('Yaldevi'), 'yaldevi')
})

test('fold is idempotent', () => {
  assert.equal(fold(fold('ÁÉÍÓÚÑ')), fold('ÁÉÍÓÚÑ'))
})

test('compareFonts sorts by name', () => {
  const a = entry({ name: 'Ácrata' })
  const b = entry({ name: 'Bitter' })

  assert.ok(compareFonts(a, b, 'name') < 0)
  assert.ok(compareFonts(b, a, 'name') > 0)
  assert.equal(compareFonts(a, a, 'name'), 0)
})

test('compareFonts reverses the order for name-desc', () => {
  const a = entry({ name: 'Ácrata' })
  const b = entry({ name: 'Bitter' })

  assert.ok(compareFonts(a, b, 'name-desc') > 0)
  assert.ok(compareFonts(b, a, 'name-desc') < 0)
})

test('compareFonts sorts by first designer and breaks ties by name', () => {
  const ana = entry({ name: 'Zarathustra', designers: ['Ana Sanfelippo'] })
  const bea = entry({ name: 'Almendra', designers: ['Bea'] })

  assert.ok(compareFonts(ana, bea, 'designer') < 0)
  assert.ok(compareFonts(bea, ana, 'designer') > 0)

  const anaA = entry({ name: 'Almendra', designers: ['Ana'] })
  const anaB = entry({ name: 'Bitter', designers: ['Ana'] })
  assert.ok(compareFonts(anaA, anaB, 'designer') < 0)
})

test('compareFonts treats a missing designer as an empty string', () => {
  const none = entry({ name: 'Anon', designers: [] })
  const bea = entry({ name: 'Almendra', designers: ['Bea'] })

  assert.ok(compareFonts(none, bea, 'designer') < 0)
})

test('getScriptOptions dedupes, sorts and keeps Latin first', () => {
  const fonts = [
    entry({ name: 'A', scripts: ['Latin', 'Cyrillic'] }),
    entry({ name: 'B', scripts: ['Devanagari', 'Latin'] }),
    entry({ name: 'C', scripts: ['Arabic'] }),
  ]

  assert.deepEqual(getScriptOptions(fonts), [
    'Latin',
    'Arabic',
    'Cyrillic',
    'Devanagari',
  ])
})

test('getScriptOptions returns an empty list without fonts', () => {
  assert.deepEqual(getScriptOptions([]), [])
})
