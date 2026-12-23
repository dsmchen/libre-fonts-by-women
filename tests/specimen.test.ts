import { expect, test } from 'vitest'
import { faceLabel, specimenFaceOptions, specimenFaces } from '@/lib/specimen'
import type { FontFace } from '@/types/font'

const fond: FontFace = {
  family: 'Basalte-Fond',
  label: 'Fond',
  file: 'degheest/Basalte-Fond.woff2',
  weight: 400,
  style: 'normal',
}

const volume: FontFace = {
  family: 'Basalte-Volume',
  label: 'Volume',
  file: 'degheest/Basalte-Volume.woff2',
  weight: 400,
  style: 'normal',
}

test('faceLabel prefers the explicit label and falls back to the family', () => {
  expect(faceLabel(fond)).toBe('Fond')
  expect(faceLabel({ ...fond, label: undefined })).toBe('Basalte-Fond')
})

test('specimenFaceOptions returns labelled families sharing the selection', () => {
  expect(specimenFaceOptions([fond, volume], fond)).toEqual([
    { family: 'Basalte-Fond', label: 'Fond' },
    { family: 'Basalte-Volume', label: 'Volume' },
  ])
})

test('specimenFaces adds static faces that provide a missing style', () => {
  const variable: FontFace = {
    family: 'league-gothic-variable',
    file: 'league-gothic-variable.woff2',
    weight: 400,
    style: 'normal',
    variable: true,
  }
  const italic: FontFace = {
    family: 'league_gothicitalic',
    file: 'leaguegothic-italic-webfont.woff2',
    weight: 400,
    style: 'italic',
  }
  const condensedItalic: FontFace = {
    ...italic,
    family: 'league_gothiccondensed_italic',
    file: 'leaguegothic-condenseditalic-webfont.woff2',
  }
  const staticRoman: FontFace = {
    ...italic,
    family: 'league_gothicregular',
    file: 'leaguegothic-regular-webfont.woff2',
    style: 'normal',
  }

  expect(
    specimenFaces([variable, italic, condensedItalic, staticRoman]),
  ).toEqual([variable, italic, condensedItalic])
})
