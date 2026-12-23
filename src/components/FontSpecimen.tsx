'use client'

import { useId, useState } from 'react'
import { flushSync } from 'react-dom'
import type { CSSProperties } from 'react'
import { SpecimenControls } from '@/components/SpecimenControls'
import {
  DEFAULT_SAMPLE,
  chooseInitialFace,
  faceKey,
  faceVariant,
  nextFaceFamily,
  nextStyleFace,
  nextVariantFace,
  nextWeightFace,
  specimenFaceOptions,
  specimenStyles,
  specimenVariants,
  specimenWeights,
} from '@/lib/specimen'
import type { FontAxis, FontFace, FontFaceVariant } from '@/types/font'

type FontSpecimenProps = {
  family?: string
  faces?: readonly FontFace[]
  axes?: readonly FontAxis[]
}

export function FontSpecimen({
  family,
  faces = [],
  axes = [],
}: FontSpecimenProps) {
  const [text, setText] = useState(DEFAULT_SAMPLE)
  const previewFaces = faces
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

  const showAxisSliders = Boolean(selectedFace?.variable && axes.length > 0)
  const variationSettings = showAxisSliders
    ? axes
        .map((axis) => `'${axis.tag}' ${axisValues[axis.tag] ?? axis.default}`)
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

  const groupFaces = selectedFace
    ? previewFaces.filter(
        (face) => (face.label ?? null) === (selectedFace.label ?? null),
      )
    : previewFaces
  const weightOptions = specimenWeights(
    selectedFace
      ? groupFaces.filter(
          (face) =>
            face.style === selectedFace.style &&
            faceVariant(face) === faceVariant(selectedFace),
        )
      : groupFaces,
  )
  const styleOptions = specimenStyles(
    selectedFace
      ? previewFaces.filter(
          (face) =>
            face.weight === selectedFace.weight &&
            faceVariant(face) === faceVariant(selectedFace) &&
            (selectedFace.variable ||
              face.variable ||
              (face.label ?? null) === (selectedFace.label ?? null)),
        )
      : groupFaces,
  )
  const variantOptions = specimenVariants(
    selectedFace
      ? groupFaces.filter(
          (face) =>
            face.weight === selectedFace.weight &&
            face.style === selectedFace.style,
        )
      : groupFaces,
  )
  const selectedWeight = selectedFace
    ? selectedFace.variable
      ? (axisValues.wght ?? selectedFace.weight)
      : selectedFace.weight
    : undefined
  const faceOptions = specimenFaceOptions(
    previewFaces,
    selectedFace,
    selectedWeight,
  )

  function updateSelectedFace(
    next: FontFace | undefined,
    axisUpdate?: { tag: string; value: number },
  ) {
    if (!next) return
    const key = faceKey(next)
    const apply = () => {
      if (axisUpdate) {
        setAxisValues((current) => ({
          ...current,
          [axisUpdate.tag]: axisUpdate.value,
        }))
      }
      setSelectedKey(key)
    }
    const viewTransitionDocument = document as Document & {
      startViewTransition?: (update: () => void) => unknown
    }
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (viewTransitionDocument.startViewTransition && !reduceMotion) {
      viewTransitionDocument.startViewTransition(() => {
        flushSync(apply)
      })
      return
    }
    apply()
  }

  function selectWeight(weight: number) {
    updateSelectedFace(
      nextWeightFace(previewFaces, selectedFace, weight, family),
    )
  }

  function selectStyle(style: FontFace['style']) {
    updateSelectedFace(nextStyleFace(previewFaces, selectedFace, style, family))
  }

  function selectVariant(variant: FontFaceVariant) {
    updateSelectedFace(
      nextVariantFace(previewFaces, selectedFace, variant, family),
    )
  }

  function selectFace(familyName: string) {
    const next = nextFaceFamily(
      previewFaces,
      selectedFace,
      familyName,
      selectedWeight,
    )
    if (!next) return
    const weightAxis = axes.find((axis) => axis.tag === 'wght')
    const syncVariableWeight =
      next.variable && weightAxis && selectedFace && !selectedFace.variable
    updateSelectedFace(
      next,
      syncVariableWeight && selectedWeight !== undefined
        ? {
            tag: 'wght',
            value: Math.min(
              weightAxis.max,
              Math.max(weightAxis.min, selectedWeight),
            ),
          }
        : undefined,
    )
  }

  function updateAxis(tag: string, value: number) {
    setAxisValues((current) => ({ ...current, [tag]: value }))
  }

  return (
    <div>
      <p
        className="page-enter page-enter-late min-h-[1.2em] wrap-break-word text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[1.1]"
        style={sampleStyle}
      >
        {text.trim() ? text : '\u00a0'}
      </p>

      <SpecimenControls
        axes={axes}
        axisValues={axisValues}
        faceOptions={faceOptions}
        onAxisChange={updateAxis}
        onSelectFace={selectFace}
        onSelectStyle={selectStyle}
        onSelectVariant={selectVariant}
        onSelectWeight={selectWeight}
        selectedFace={selectedFace}
        styleOptions={styleOptions}
        variantOptions={variantOptions}
        weightOptions={weightOptions}
      />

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
