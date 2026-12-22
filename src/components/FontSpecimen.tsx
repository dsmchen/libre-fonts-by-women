'use client'

import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import type { FontAxis, FontFace } from '@/types/font'

const DEFAULT_SAMPLE = 'The quick brown fox jumps over the lazy dog'

const CONTROL_BUTTON =
  'border border-rule px-2 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper'

const AXIS_LABELS: Record<string, string> = {
  wght: 'Weight',
  wdth: 'Width',
  opsz: 'Optical size',
  slnt: 'Slant',
  GRAD: 'Grade',
  SOFT: 'Softness',
  WONK: 'Wonk',
}

type FontSpecimenProps = {
  family?: string
  faces?: readonly FontFace[]
  axes?: readonly FontAxis[]
}

function faceKey(face: FontFace) {
  return `${face.family}|${face.weight}|${face.style}|${face.variant ?? 'normal'}`
}

function faceVariant(face: FontFace | undefined) {
  return face?.variant ?? 'normal'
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

function chooseInitialFace(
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

function axisLabel(tag: string) {
  return AXIS_LABELS[tag] ?? tag.toUpperCase()
}

export function FontSpecimen({
  family,
  faces = [],
  axes = [],
}: FontSpecimenProps) {
  const [text, setText] = useState(DEFAULT_SAMPLE)
  const variableFaces = faces.filter((face) => face.variable)
  const previewFaces = variableFaces.length > 0 ? variableFaces : faces
  const initialFace = chooseInitialFace(previewFaces, family)
  const [selectedKey, setSelectedKey] = useState(
    initialFace ? faceKey(initialFace) : null,
  )
  const [axisValues, setAxisValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(axes.map((axis) => [axis.tag, axis.default])),
  )
  const selectedFace =
    previewFaces.find((face) => faceKey(face) === selectedKey) ?? initialFace
  const inputId = useId()
  const axisId = useId()

  const weightOptions = [
    ...new Set(previewFaces.map((face) => face.weight)),
  ].sort((a, b) => a - b)
  const styleOptions = [...new Set(previewFaces.map((face) => face.style))]
  const variantOptions = [
    ...new Set(previewFaces.map((face) => faceVariant(face))),
  ]
  const faceOptions = selectedFace
    ? [
        ...new Set(
          previewFaces
            .filter(
              (face) =>
                face.weight === selectedFace.weight &&
                face.style === selectedFace.style &&
                faceVariant(face) === faceVariant(selectedFace),
            )
            .map((face) => face.family),
        ),
      ]
    : []

  const showWeightButtons = !selectedFace?.variable && weightOptions.length > 1
  const showStyleButtons = styleOptions.length > 1
  const showVariantButtons = variantOptions.length > 1
  const showFaceButtons = faceOptions.length > 1
  const showAxisSliders = Boolean(selectedFace?.variable && axes.length > 0)
  const showControls =
    showWeightButtons ||
    showStyleButtons ||
    showVariantButtons ||
    showFaceButtons ||
    showAxisSliders

  const variationSettings =
    showAxisSliders && axes.length > 0
      ? axes
          .map(
            (axis) => `'${axis.tag}' ${axisValues[axis.tag] ?? axis.default}`,
          )
          .join(', ')
      : undefined

  const sampleStyle: CSSProperties | undefined = selectedFace
    ? {
        fontFamily: `'${selectedFace.family}'`,
        fontStyle: selectedFace.style,
        fontWeight: selectedFace.variable
          ? (axisValues.wght ?? selectedFace.weight)
          : selectedFace.weight,
        ...(variationSettings
          ? { fontVariationSettings: variationSettings }
          : {}),
      }
    : family
      ? { fontFamily: `'${family}'` }
      : undefined

  function selectWeight(weight: number) {
    const weightMatches = previewFaces.filter((face) => face.weight === weight)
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
    const next = chooseFace(pool, [selectedFace?.family, family])
    if (next) setSelectedKey(faceKey(next))
  }

  function selectStyle(style: FontFace['style']) {
    const styleMatches = previewFaces.filter((face) => face.style === style)
    const variantMatches = styleMatches.filter(
      (face) => faceVariant(face) === faceVariant(selectedFace),
    )
    const candidates = variantMatches.length ? variantMatches : styleMatches
    if (candidates.length === 0) return
    const currentWeight = selectedFace?.weight ?? candidates[0].weight
    const nearestDistance = Math.min(
      ...candidates.map((face) => Math.abs(face.weight - currentWeight)),
    )
    const pool = candidates.filter(
      (face) => Math.abs(face.weight - currentWeight) === nearestDistance,
    )
    const next = chooseFace(pool, [selectedFace?.family, family])
    if (next) setSelectedKey(faceKey(next))
  }

  function selectVariant(variant: (typeof variantOptions)[number]) {
    const candidates = previewFaces.filter(
      (face) => faceVariant(face) === variant,
    )
    if (candidates.length === 0) return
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
    const next = chooseFace(pool, [selectedFace?.family, family])
    if (next) setSelectedKey(faceKey(next))
  }

  function selectFace(familyName: string) {
    if (!selectedFace) return
    const next = previewFaces.find(
      (face) =>
        face.family === familyName &&
        face.weight === selectedFace.weight &&
        face.style === selectedFace.style &&
        faceVariant(face) === faceVariant(selectedFace),
    )
    if (next) setSelectedKey(faceKey(next))
  }

  return (
    <div>
      <p
        className="page-enter page-enter-late min-h-[1.2em] wrap-break-word text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[1.1]"
        style={sampleStyle}
      >
        {text.trim() ? text : '\u00a0'}
      </p>

      {showControls ? (
        <div className="mt-6 grid gap-4">
          {showWeightButtons ||
          showStyleButtons ||
          showVariantButtons ||
          showFaceButtons ? (
            <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
              {showWeightButtons ? (
                <fieldset className="min-w-0">
                  <legend className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                    Weight
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {weightOptions.map((weight) => (
                      <button
                        aria-pressed={selectedFace?.weight === weight}
                        className={CONTROL_BUTTON}
                        key={weight}
                        onClick={() => selectWeight(weight)}
                        type="button"
                      >
                        {weight}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {showStyleButtons ? (
                <fieldset className="min-w-0">
                  <legend className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                    Style
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {styleOptions.map((style) => (
                      <button
                        aria-pressed={selectedFace?.style === style}
                        className={CONTROL_BUTTON}
                        key={style}
                        onClick={() => selectStyle(style)}
                        type="button"
                      >
                        {style === 'italic' ? 'Italic' : 'Roman'}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {showVariantButtons ? (
                <fieldset className="min-w-0">
                  <legend className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                    Variant
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {variantOptions.map((variant) => (
                      <button
                        aria-pressed={faceVariant(selectedFace) === variant}
                        className={CONTROL_BUTTON}
                        key={variant}
                        onClick={() => selectVariant(variant)}
                        type="button"
                      >
                        {variant === 'small-caps' ? 'Small caps' : 'Normal'}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {showFaceButtons ? (
                <fieldset className="min-w-0">
                  <legend className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                    Face
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {faceOptions.map((faceFamily) => (
                      <button
                        aria-pressed={selectedFace?.family === faceFamily}
                        className={CONTROL_BUTTON}
                        key={faceFamily}
                        onClick={() => selectFace(faceFamily)}
                        type="button"
                      >
                        {faceFamily}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}
            </div>
          ) : null}

          {showAxisSliders ? (
            <fieldset className="min-w-0 max-w-md">
              <legend className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
                Variable axes
              </legend>
              <div className="mt-3 grid gap-3">
                {axes.map((axis) => {
                  const fieldId = `${axisId}-${axis.tag}`
                  const value = axisValues[axis.tag] ?? axis.default
                  return (
                    <div key={axis.tag}>
                      <div className="flex items-baseline justify-between gap-4">
                        <label
                          className="text-[0.65rem] uppercase tracking-[0.14em] text-muted"
                          htmlFor={fieldId}
                        >
                          {axisLabel(axis.tag)}{' '}
                          <span className="normal-case tracking-normal">
                            ({axis.tag})
                          </span>
                        </label>
                        <output
                          className="text-xs tabular-nums text-muted"
                          htmlFor={fieldId}
                        >
                          {value}
                        </output>
                      </div>
                      <input
                        className="mt-1 w-full accent-accent"
                        id={fieldId}
                        max={axis.max}
                        min={axis.min}
                        onChange={(event) =>
                          setAxisValues((current) => ({
                            ...current,
                            [axis.tag]: Number(event.target.value),
                          }))
                        }
                        step={1}
                        type="range"
                        value={value}
                      />
                    </div>
                  )
                })}
              </div>
            </fieldset>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6">
        <label
          className="text-[0.65rem] uppercase tracking-[0.14em] text-muted"
          htmlFor={inputId}
        >
          Edit sample
        </label>
        <div className="mt-2 flex items-center gap-3 border border-rule bg-paper px-3 py-2 transition-colors focus-within:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-muted"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <input
            className="min-w-0 flex-1 bg-transparent text-base placeholder:text-muted focus:outline-none"
            id={inputId}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type to preview…"
            type="text"
            value={text}
          />
          <button
            className="shrink-0 border border-rule px-2 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink"
            onClick={() => setText(DEFAULT_SAMPLE)}
            type="button"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
