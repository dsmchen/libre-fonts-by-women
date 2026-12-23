import { expect, test } from 'vitest'
import { faceLabel, nextFaceFamily, specimenFaceOptions } from '@/lib/specimen'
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

const yaldeviVariable: FontFace = {
  family: 'yaldevi-variable',
  label: 'Colombo',
  file: 'yaldevi-variable.woff2',
  weight: 400,
  weightRange: [200, 700],
  style: 'normal',
  variable: true,
}

const yaldeviJaffna: FontFace[] = [
  {
    family: 'yaldevi_jaffnaextralight',
    label: 'Jaffna',
    file: 'yaldevijaffna-extralight-webfont.woff2',
    weight: 200,
    style: 'normal',
  },
  {
    family: 'yaldevi_jaffnalight',
    label: 'Jaffna',
    file: 'yaldevijaffna-light-webfont.woff2',
    weight: 300,
    style: 'normal',
  },
  {
    family: 'yaldevi_jaffnaregular',
    label: 'Jaffna',
    file: 'yaldevijaffna-regular-webfont.woff2',
    weight: 400,
    style: 'normal',
  },
  {
    family: 'yaldevi_jaffnabold',
    label: 'Jaffna',
    file: 'yaldevijaffna-bold-webfont.woff2',
    weight: 700,
    style: 'normal',
  },
]

test('specimenFaceOptions keeps faces available across weight ranges', () => {
  const faces = [yaldeviVariable, ...yaldeviJaffna]

  expect(specimenFaceOptions(faces, yaldeviJaffna[0], 200)).toEqual([
    { family: 'yaldevi-variable', label: 'Colombo' },
    { family: 'yaldevi_jaffnaextralight', label: 'Jaffna' },
  ])
  expect(specimenFaceOptions(faces, yaldeviVariable, 650)).toEqual([
    { family: 'yaldevi-variable', label: 'Colombo' },
    { family: 'yaldevi_jaffnabold', label: 'Jaffna' },
  ])
})

test('nextFaceFamily switches to a variable face covering the current weight', () => {
  const faces = [yaldeviVariable, ...yaldeviJaffna]

  expect(nextFaceFamily(faces, yaldeviJaffna[1], 'yaldevi-variable', 300)).toBe(
    yaldeviVariable,
  )
  expect(
    nextFaceFamily(faces, yaldeviVariable, 'yaldevi_jaffnabold', 650),
  ).toBe(yaldeviJaffna[3])
})
