import { useId } from 'react'
import type { CSSProperties } from 'react'
import type { SpecimenFaceOption } from '@/lib/specimen'
import type { FontAxis, FontFace, FontFaceVariant } from '@/types/font'

const CONTROL_BUTTON =
  'border border-rule px-2 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper'

const LEGEND = 'text-[0.65rem] uppercase tracking-[0.14em] text-muted'

const AXIS_LABEL = 'text-xs text-muted'

const AXIS_LABELS: Record<string, string> = {
  wght: 'Weight',
  wdth: 'Width',
  opsz: 'Optical size',
  slnt: 'Slant',
  GRAD: 'Grade',
  SOFT: 'Softness',
  WONK: 'Wonk',
}

// Fraunces only applies the WONK axis to glyphs at optical sizes 22 and up.
const WONK_MIN_OPSZ = 22

type SpecimenControlsProps = {
  axes: readonly FontAxis[]
  axisValues: Readonly<Record<string, number>>
  faceOptions: readonly SpecimenFaceOption[]
  selectedFace?: FontFace
  styleOptions: readonly FontFace['style'][]
  variantOptions: readonly FontFaceVariant[]
  weightOptions: readonly number[]
  onAxisChange: (tag: string, value: number) => void
  onSelectFace: (family: string) => void
  onSelectStyle: (style: FontFace['style']) => void
  onSelectVariant: (variant: FontFaceVariant) => void
  onSelectWeight: (weight: number) => void
}

type Option<T> = {
  label: string
  value: T
}

function axisLabel(tag: string) {
  return AXIS_LABELS[tag] ?? tag.toUpperCase()
}

function isToggleAxis(axis: FontAxis) {
  return axis.min === 0 && axis.max === 1
}

function OptionFieldset<T extends string | number>({
  name,
  label,
  options,
  selected,
  onSelect,
}: {
  name: string
  label: string
  options: readonly Option<T>[]
  selected: T | undefined
  onSelect: (value: T) => void
}) {
  return (
    <fieldset
      className="min-w-0"
      style={{ viewTransitionName: `specimen-${name}` }}
    >
      <legend className={LEGEND}>{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            aria-pressed={selected === option.value}
            className={CONTROL_BUTTON}
            key={String(option.value)}
            onClick={() => onSelect(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function SpecimenControls({
  axes,
  axisValues,
  faceOptions,
  selectedFace,
  styleOptions,
  variantOptions,
  weightOptions,
  onAxisChange,
  onSelectFace,
  onSelectStyle,
  onSelectVariant,
  onSelectWeight,
}: SpecimenControlsProps) {
  const axisId = useId()
  const showWeightButtons = !selectedFace?.variable && weightOptions.length > 1
  const showStyleButtons = styleOptions.length > 1
  const showVariantButtons = variantOptions.length > 1
  const showFaceButtons = faceOptions.length > 1
  const showAxisControls = Boolean(selectedFace?.variable && axes.length > 0)
  const showOptionGroups =
    showWeightButtons ||
    showStyleButtons ||
    showVariantButtons ||
    showFaceButtons

  if (!showOptionGroups && !showAxisControls) return null

  return (
    <div className="mt-6 flex flex-wrap items-start gap-x-8 gap-y-4">
      {showWeightButtons ? (
        <OptionFieldset
          label="Weight"
          name="weight"
          onSelect={onSelectWeight}
          options={weightOptions.map((weight) => ({
            label: String(weight),
            value: weight,
          }))}
          selected={selectedFace?.weight}
        />
      ) : null}

      {showStyleButtons ? (
        <OptionFieldset
          label="Style"
          name="style"
          onSelect={onSelectStyle}
          options={styleOptions.map((style) => ({
            label: style === 'italic' ? 'Italic' : 'Roman',
            value: style,
          }))}
          selected={selectedFace?.style}
        />
      ) : null}

      {showVariantButtons ? (
        <OptionFieldset
          label="Variant"
          name="variant"
          onSelect={onSelectVariant}
          options={variantOptions.map((variant) => ({
            label: variant === 'small-caps' ? 'Small caps' : 'Normal',
            value: variant,
          }))}
          selected={selectedFace?.variant ?? 'normal'}
        />
      ) : null}

      {showFaceButtons ? (
        <OptionFieldset
          label="Face"
          name="face"
          onSelect={onSelectFace}
          options={faceOptions.map((face) => ({
            label: face.label,
            value: face.family,
          }))}
          selected={selectedFace?.family}
        />
      ) : null}

      {showAxisControls ? (
        <fieldset className="min-w-0 w-80 max-w-full">
          <legend className={LEGEND}>Variable axes</legend>
          <div className="mt-2 grid grid-cols-2 gap-x-5 gap-y-3">
            {axes.map((axis) => {
              const fieldId = `${axisId}-${axis.tag}`
              const value = axisValues[axis.tag] ?? axis.default
              if (isToggleAxis(axis)) {
                const hintId = `${fieldId}-hint`
                const disabled =
                  axis.tag === 'WONK' &&
                  (axisValues.opsz ?? Infinity) < WONK_MIN_OPSZ
                return (
                  <label
                    className="flex cursor-pointer flex-col gap-1 self-start has-[:disabled]:cursor-not-allowed"
                    htmlFor={fieldId}
                    key={axis.tag}
                  >
                    <span className="flex w-full items-start justify-between gap-4">
                      <span className={AXIS_LABEL}>{axisLabel(axis.tag)}</span>
                      <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-rule bg-paper px-0.5 transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:disabled]:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                        <input
                          aria-describedby={disabled ? hintId : undefined}
                          checked={value >= axis.max}
                          className="peer sr-only"
                          disabled={disabled}
                          id={fieldId}
                          onChange={(event) =>
                            onAxisChange(
                              axis.tag,
                              event.target.checked ? axis.max : axis.min,
                            )
                          }
                          role="switch"
                          type="checkbox"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none h-3.5 w-3.5 rounded-full bg-muted transition-transform peer-checked:translate-x-4 peer-checked:bg-paper"
                        />
                      </span>
                    </span>
                    {disabled ? (
                      <span
                        className="text-[0.65rem] leading-snug text-muted"
                        id={hintId}
                      >
                        Needs optical size 22+
                      </span>
                    ) : null}
                  </label>
                )
              }
              return (
                <div key={axis.tag}>
                  <div className="flex items-baseline justify-between gap-4">
                    <label className={AXIS_LABEL} htmlFor={fieldId}>
                      {axisLabel(axis.tag)}
                    </label>
                    <output
                      className="text-xs tabular-nums text-muted"
                      htmlFor={fieldId}
                    >
                      {value}
                    </output>
                  </div>
                  <input
                    className="axis-range mt-1 w-full"
                    id={fieldId}
                    max={axis.max}
                    min={axis.min}
                    onChange={(event) =>
                      onAxisChange(axis.tag, Number(event.target.value))
                    }
                    step={1}
                    style={
                      {
                        '--range-progress': `${
                          axis.max === axis.min
                            ? 0
                            : ((value - axis.min) / (axis.max - axis.min)) * 100
                        }%`,
                      } as CSSProperties
                    }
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
  )
}
