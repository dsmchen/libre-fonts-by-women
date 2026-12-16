import { expect, test } from 'vitest'
import {
  getDesignerSiblings,
  getFamilySiblings,
  toRelatedFont,
} from '../src/lib/related-fonts.ts'
import type { FontRecord } from '../src/types/font.ts'

function font(
  overrides: Partial<FontRecord> & { id: string; name: string },
): FontRecord {
  return {
    sourceSlug: overrides.id,
    designers: [],
    category: 'sans',
    scripts: ['Latin'],
    familyGroup: overrides.id,
    description: '',
    links: [],
    faces: [],
    variableAxes: [],
    license: null,
    status: 'published',
    sourceUrl: 'https://example.com',
    ...overrides,
  }
}

test('toRelatedFont keeps only the fields a related list needs', () => {
  const record = font({
    id: 'degheest-louise',
    name: 'Degheest Louise',
    specimenFamily: 'degheestlouise',
    designers: ['Eugénie Bidaut'],
  })

  expect(toRelatedFont(record)).toEqual({
    id: 'degheest-louise',
    name: 'Degheest Louise',
    specimenFamily: 'degheestlouise',
  })
})

test('getFamilySiblings includes the family and excludes the record itself', () => {
  const target = font({
    id: 'degheest-louise',
    name: 'Louise',
    familyGroup: 'degheest',
  })
  const sibling = font({
    id: 'degheest-abordage',
    name: 'Abordage',
    familyGroup: 'degheest',
  })
  const cousin = font({
    id: 'degheest-director',
    name: 'Director',
    familyGroup: 'degheest',
  })
  const stranger = font({ id: 'bitter', name: 'Bitter', familyGroup: 'bitter' })

  expect(
    getFamilySiblings(target, [target, sibling, cousin, stranger]),
  ).toEqual([
    { id: 'degheest-abordage', name: 'Abordage', specimenFamily: undefined },
    { id: 'degheest-director', name: 'Director', specimenFamily: undefined },
  ])
})

test('getFamilySiblings sorts by name', () => {
  const target = font({ id: 'a', name: 'A', familyGroup: 'g' })
  const zed = font({ id: 'b', name: 'Zed', familyGroup: 'g' })
  const alfa = font({ id: 'c', name: 'Alfa', familyGroup: 'g' })

  expect(
    getFamilySiblings(target, [target, zed, alfa]).map((item) => item.name),
  ).toEqual(['Alfa', 'Zed'])
})

test('getDesignerSiblings matches shared designers across families', () => {
  const target = font({
    id: 'target',
    name: 'Target',
    familyGroup: 'g',
    designers: ['Ana', 'Bea'],
  })
  const shared = font({
    id: 'shared',
    name: 'Shared',
    familyGroup: 'other',
    designers: ['Bea'],
  })
  const sameFamily = font({
    id: 'sibling',
    name: 'Sibling',
    familyGroup: 'g',
    designers: ['Ana'],
  })
  const unrelated = font({
    id: 'unrelated',
    name: 'Unrelated',
    familyGroup: 'other',
    designers: ['Zoe'],
  })

  expect(
    getDesignerSiblings(target, [target, shared, sameFamily, unrelated]).map(
      (item) => item.id,
    ),
  ).toEqual(['shared'])
})

test('getDesignerSiblings returns an empty list without matches', () => {
  const target = font({ id: 'a', name: 'A', designers: ['Ana'] })
  const other = font({ id: 'b', name: 'B', designers: ['Bea'] })

  expect(getDesignerSiblings(target, [target, other])).toEqual([])
})
