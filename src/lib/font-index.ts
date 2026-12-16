import type { DescriptionPart } from '@/types/font'

export type FontIndexEntry = {
  id: string
  name: string
  designers: string[]
  description: string
  descriptionParts?: DescriptionPart[]
  category: string
  scripts: string[]
  project?: string
  specimenFamily?: string
}

export const CATEGORIES = ['sans', 'serif', 'display', 'script', 'slab', 'mono']

export const SORTS = {
  name: 'Name A–Z',
  'name-desc': 'Name Z–A',
  designer: 'Designer',
} as const

export type SortKey = keyof typeof SORTS

/** Session key remembering the last index URL so detail pages can return to it. */
export const INDEX_URL_KEY = 'lfbw:font-index-url'

/** Lowercase and strip diacritics so `acrata` matches `Ácrata`. */
export function fold(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function searchText(font: FontIndexEntry) {
  return fold(
    [
      font.name,
      font.designers.join(' '),
      font.description,
      font.project ?? '',
      font.category,
      font.scripts.join(' '),
    ].join(' '),
  )
}

export function compareFonts(
  a: FontIndexEntry,
  b: FontIndexEntry,
  sort: SortKey,
) {
  if (sort === 'designer') {
    const designerA = a.designers[0] ?? ''
    const designerB = b.designers[0] ?? ''
    return designerA.localeCompare(designerB) || a.name.localeCompare(b.name)
  }

  const byName = a.name.localeCompare(b.name)
  return sort === 'name-desc' ? -byName : byName
}

export function getScriptOptions(fonts: FontIndexEntry[]) {
  const scripts = new Set<string>()
  for (const font of fonts) {
    for (const item of font.scripts) scripts.add(item)
  }

  return [...scripts].sort((a, b) =>
    a === 'Latin' ? -1 : b === 'Latin' ? 1 : a.localeCompare(b),
  )
}
