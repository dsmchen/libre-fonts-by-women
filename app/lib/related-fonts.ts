import type { FontRecord } from '../../src/types/font'

export type RelatedFont = {
  id: string
  name: string
  specimenFamily?: string
}

export function toRelatedFont(font: FontRecord): RelatedFont {
  return {
    id: font.id,
    name: font.name,
    specimenFamily: font.specimenFamily,
  }
}

export function getFamilySiblings(
  font: FontRecord,
  fonts: FontRecord[],
): RelatedFont[] {
  return fonts
    .filter(
      (item) => item.familyGroup === font.familyGroup && item.id !== font.id,
    )
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(toRelatedFont)
}
