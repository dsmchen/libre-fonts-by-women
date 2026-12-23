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

function facesShareLabel(a: FontFace, b: FontFace | undefined) {
  return (a.label ?? null) === (b?.label ?? null)
}

function faceSupportsWeight(face: FontFace, weight: number) {
  if (face.weight === weight) return true
  return (
    face.weightRange !== undefined &&
    weight >= face.weightRange[0] &&
    weight <= face.weightRange[1]
  )
}

function faceMatchesStyle(face: FontFace, selectedFace: FontFace) {
  return (
    face.style === selectedFace.style &&
    faceVariant(face) === faceVariant(selectedFace)
  )
}

function nearestFace(faces: readonly FontFace[], weight: number) {
  return faces.reduce((closest, face) =>
    Math.abs(face.weight - weight) < Math.abs(closest.weight - weight)
      ? face
      : closest,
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
  weight?: number,
) {
  if (!selectedFace) return []
  const targetWeight = weight ?? selectedFace.weight
  const groups = new Map<string, FontFace[]>()
  for (const face of faces) {
    if (!faceMatchesStyle(face, selectedFace)) continue
    const key = face.label ?? face.family
    const group = groups.get(key)
    if (group) group.push(face)
    else groups.set(key, [face])
  }

  const options: SpecimenFaceOption[] = []
  for (const group of groups.values()) {
    const covering = group.filter((face) =>
      faceSupportsWeight(face, targetWeight),
    )
    let candidates = covering
    if (candidates.length === 0 && selectedFace.variable) {
      const hasVariable = group.some((face) => face.variable)
      const weights = group.map((face) => face.weight)
      const min = Math.min(...weights)
      const max = Math.max(...weights)
      if (!hasVariable && targetWeight >= min && targetWeight <= max) {
        candidates = group
      }
    }
    if (candidates.length === 0) continue
    const face = nearestFace(candidates, targetWeight)
    options.push({ family: face.family, label: faceLabel(face) })
  }
  return options
}

export function nextWeightFace(
  faces: readonly FontFace[],
  selectedFace: FontFace | undefined,
  weight: number,
  preferredFamily?: string,
) {
  const weightMatches = faces.filter((face) => face.weight === weight)
  const labelMatches = weightMatches.filter((face) =>
    facesShareLabel(face, selectedFace),
  )
  const scopedMatches = labelMatches.length ? labelMatches : weightMatches
  const variantMatches = scopedMatches.filter(
    (face) => faceVariant(face) === faceVariant(selectedFace),
  )
  const candidates = variantMatches.length ? variantMatches : scopedMatches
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
  const labelMatches = styleMatches.filter((face) =>
    facesShareLabel(face, selectedFace),
  )
  const scopedMatches = labelMatches.length ? labelMatches : styleMatches
  const variantMatches = scopedMatches.filter(
    (face) => faceVariant(face) === faceVariant(selectedFace),
  )
  const candidates = variantMatches.length ? variantMatches : scopedMatches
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
  const variantMatches = faces.filter((face) => faceVariant(face) === variant)
  const labelMatches = variantMatches.filter((face) =>
    facesShareLabel(face, selectedFace),
  )
  const candidates = labelMatches.length ? labelMatches : variantMatches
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
  weight?: number,
) {
  if (!selectedFace) return undefined
  const targetWeight = weight ?? selectedFace.weight
  const candidates = faces.filter(
    (face) => face.family === family && faceMatchesStyle(face, selectedFace),
  )
  return (
    candidates.find((face) => faceSupportsWeight(face, targetWeight)) ??
    candidates[0]
  )
}
