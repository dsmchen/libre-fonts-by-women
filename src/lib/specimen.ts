import type { FontFace, FontFaceVariant } from '@/types/font'

export const DEFAULT_SAMPLE = 'The quick brown fox jumps over the lazy dog'

export function faceKey(face: FontFace) {
  return `${face.family}|${face.weight}|${face.style}|${face.variant ?? 'normal'}`
}

export function faceLabel(face: FontFace) {
  return face.label ?? face.family
}

export function faceVariant(face: FontFace | undefined): FontFaceVariant {
  return face?.variant ?? 'normal'
}

function facesShareSelection(a: FontFace, b: FontFace) {
  return (
    a.weight === b.weight &&
    a.style === b.style &&
    faceVariant(a) === faceVariant(b)
  )
}

function commonPrefixLength(a: string, b: string) {
  let length = 0
  while (length < a.length && length < b.length && a[length] === b[length]) {
    length += 1
  }
  return length
}

function chooseFace(
  candidates: readonly FontFace[],
  preferredFamilies: readonly (string | undefined)[],
): FontFace | undefined {
  for (const family of preferredFamilies) {
    if (!family) continue
    const exact = candidates.find((face) => face.family === family)
    if (exact) return exact
  }
  const preferred = preferredFamilies.find(Boolean) ?? ''
  return [...candidates].sort(
    (a, b) =>
      commonPrefixLength(preferred, b.family) -
      commonPrefixLength(preferred, a.family),
  )[0]
}

export function specimenFaces(faces: readonly FontFace[]) {
  const variableFaces = faces.filter((face) => face.variable)
  if (variableFaces.length === 0) return faces
  const styles = new Set(variableFaces.map((face) => face.style))
  const missingStyleFaces = faces.filter(
    (face) => !face.variable && !styles.has(face.style),
  )
  return missingStyleFaces.length > 0
    ? [...variableFaces, ...missingStyleFaces]
    : variableFaces
}

export function chooseInitialFace(
  faces: readonly FontFace[],
  preferredFamily: string | undefined,
): FontFace | undefined {
  const exact = preferredFamily
    ? faces.filter((face) => face.family === preferredFamily)
    : []
  const pool = exact.length > 0 ? exact : faces
  const normalVariants = pool.filter((face) => faceVariant(face) === 'normal')
  const variantPool = normalVariants.length > 0 ? normalVariants : pool
  return variantPool.find((face) => face.style === 'normal') ?? variantPool[0]
}

export function specimenWeights(faces: readonly FontFace[]) {
  return [...new Set(faces.map((face) => face.weight))].sort((a, b) => a - b)
}

export function specimenStyles(faces: readonly FontFace[]) {
  return [...new Set(faces.map((face) => face.style))]
}

export function specimenVariants(faces: readonly FontFace[]) {
  return [...new Set(faces.map((face) => faceVariant(face)))]
}

export type SpecimenFaceOption = {
  family: string
  label: string
}

export function specimenFaceOptions(
  faces: readonly FontFace[],
  selectedFace: FontFace | undefined,
) {
  if (!selectedFace) return []
  const options = new Map<string, SpecimenFaceOption>()
  for (const face of faces) {
    if (!facesShareSelection(face, selectedFace) || options.has(face.family)) {
      continue
    }
    options.set(face.family, {
      family: face.family,
      label: faceLabel(face),
    })
  }
  return [...options.values()]
}

export function nextWeightFace(
  faces: readonly FontFace[],
  selectedFace: FontFace | undefined,
  weight: number,
  preferredFamily?: string,
) {
  const weightMatches = faces.filter((face) => face.weight === weight)
  const variantMatches = weightMatches.filter(
    (face) => faceVariant(face) === faceVariant(selectedFace),
  )
  const candidates = variantMatches.length ? variantMatches : weightMatches
  const styleMatches = candidates.filter(
    (face) => face.style === selectedFace?.style,
  )
  const normalMatches = candidates.filter((face) => face.style === 'normal')
  const pool = styleMatches.length
    ? styleMatches
    : normalMatches.length
      ? normalMatches
      : candidates
  return chooseFace(pool, [selectedFace?.family, preferredFamily])
}

export function nextStyleFace(
  faces: readonly FontFace[],
  selectedFace: FontFace | undefined,
  style: FontFace['style'],
  preferredFamily?: string,
) {
  const styleMatches = faces.filter((face) => face.style === style)
  const variantMatches = styleMatches.filter(
    (face) => faceVariant(face) === faceVariant(selectedFace),
  )
  const candidates = variantMatches.length ? variantMatches : styleMatches
  if (candidates.length === 0) return undefined
  const currentWeight = selectedFace?.weight ?? candidates[0].weight
  const nearestDistance = Math.min(
    ...candidates.map((face) => Math.abs(face.weight - currentWeight)),
  )
  const pool = candidates.filter(
    (face) => Math.abs(face.weight - currentWeight) === nearestDistance,
  )
  return chooseFace(pool, [selectedFace?.family, preferredFamily])
}

export function nextVariantFace(
  faces: readonly FontFace[],
  selectedFace: FontFace | undefined,
  variant: FontFaceVariant,
  preferredFamily?: string,
) {
  const candidates = faces.filter((face) => faceVariant(face) === variant)
  if (candidates.length === 0) return undefined
  const currentWeight = selectedFace?.weight ?? candidates[0].weight
  const currentStyle = selectedFace?.style ?? 'normal'
  const exact = candidates.filter(
    (face) => face.weight === currentWeight && face.style === currentStyle,
  )
  let pool = exact
  if (pool.length === 0) {
    const styleMatches = candidates.filter(
      (face) => face.style === currentStyle,
    )
    const byStyle = styleMatches.length ? styleMatches : candidates
    const nearestDistance = Math.min(
      ...byStyle.map((face) => Math.abs(face.weight - currentWeight)),
    )
    pool = byStyle.filter(
      (face) => Math.abs(face.weight - currentWeight) === nearestDistance,
    )
  }
  return chooseFace(pool, [selectedFace?.family, preferredFamily])
}

export function nextFaceFamily(
  faces: readonly FontFace[],
  selectedFace: FontFace | undefined,
  family: string,
) {
  if (!selectedFace) return undefined
  return faces.find(
    (face) => face.family === family && facesShareSelection(face, selectedFace),
  )
}
