// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { FontSpecimen } from '@/components/FontSpecimen'
import type { FontFace } from '@/types/font'

const SAMPLE = 'The quick brown fox jumps over the lazy dog'

const BITTER_FACES: FontFace[] = [
  {
    family: 'bitteritalic',
    file: 'bitter-italic-webfont.woff2',
    weight: 400,
    style: 'italic',
  },
  {
    family: 'bitterregular',
    file: 'bitter-regular-webfont.woff2',
    weight: 400,
    style: 'normal',
  },
  {
    family: 'bitterbold',
    file: 'bitter-bold-webfont.woff2',
    weight: 700,
    style: 'normal',
  },
  {
    family: 'bitterbolditalic',
    file: 'bitter-bolditalic-webfont.woff2',
    weight: 700,
    style: 'italic',
  },
]

afterEach(cleanup)

test('renders the default sample with the specimen family', () => {
  const { container } = render(<FontSpecimen family="InclusiveSans" />)
  const sample = container.querySelector('p')

  expect(sample?.textContent).toBe(SAMPLE)
  expect(sample?.style.fontFamily).toContain('InclusiveSans')
  expect(sample?.classList.contains('page-enter')).toBe(true)
  expect(sample?.classList.contains('page-enter-late')).toBe(true)
})

test('renders without a specimen family style', () => {
  const { container } = render(<FontSpecimen />)
  const sample = container.querySelector('p')

  expect(sample?.textContent).toBe(SAMPLE)
  expect(sample?.style.fontFamily).toBe('')
})

test('updates the preview as the sample is edited', () => {
  const { container } = render(<FontSpecimen />)
  const input = screen.getByLabelText('Edit sample') as HTMLInputElement

  fireEvent.change(input, { target: { value: 'Bonjour' } })

  expect(input.value).toBe('Bonjour')
  expect(container.querySelector('p')?.textContent).toBe('Bonjour')
})

test('shows a non-breaking space for an empty or whitespace sample', () => {
  const { container } = render(<FontSpecimen />)
  const input = screen.getByLabelText('Edit sample')

  fireEvent.change(input, { target: { value: '   ' } })

  expect(container.querySelector('p')?.textContent).toBe('\u00a0')
})

test('reset restores the default sample', () => {
  const { container } = render(<FontSpecimen />)
  const input = screen.getByLabelText('Edit sample') as HTMLInputElement

  fireEvent.change(input, { target: { value: 'Temporary' } })
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))

  expect(input.value).toBe(SAMPLE)
  expect(container.querySelector('p')?.textContent).toBe(SAMPLE)
})

test('previews vendored weights and styles when a family has several faces', () => {
  const { container } = render(
    <FontSpecimen faces={BITTER_FACES} family="bitterregular" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('bitterregular')
  expect(sample.style.fontWeight).toBe('400')
  expect(sample.style.fontStyle).toBe('normal')
  expect(
    screen.getByRole('group', { name: 'Weight' }).querySelector('button'),
  ).toBeTruthy()
  expect(
    screen.getByRole('button', { name: '400' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    screen.getByRole('button', { name: 'Roman' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: '700' }))
  expect(sample.style.fontFamily).toContain('bitterbold')
  expect(sample.style.fontWeight).toBe('700')
  expect(
    screen.getByRole('button', { name: '700' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(sample.style.fontFamily).toContain('bitterbolditalic')
  expect(sample.style.fontWeight).toBe('700')
  expect(sample.style.fontStyle).toBe('italic')
  expect(
    screen.getByRole('button', { name: 'Italic' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    screen.getByRole('button', { name: '700' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Roman' }))
  expect(sample.style.fontFamily).toContain('bitterbold')
  expect(sample.style.fontStyle).toBe('normal')
})

test('keeps the specimen family variant when weights share style metadata', () => {
  const faces: FontFace[] = [
    {
      family: 'yaldevi_othermedium',
      file: 'c.woff2',
      weight: 500,
      style: 'normal',
    },
    {
      family: 'yaldevi_jaffnamedium',
      file: 'j.woff2',
      weight: 500,
      style: 'normal',
    },
    {
      family: 'yaldevi_jaffnaregular',
      file: 'r.woff2',
      weight: 400,
      style: 'normal',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="yaldevi_jaffnaregular" />,
  )

  fireEvent.click(screen.getByRole('button', { name: '500' }))

  expect(
    (container.querySelector('p') as HTMLParagraphElement).style.fontFamily,
  ).toContain('yaldevi_jaffnamedium')
})

test('omits weight and style controls when only one combination exists', () => {
  render(
    <FontSpecimen
      faces={[
        {
          family: 'lexend-deca',
          file: 'a.woff2',
          weight: 400,
          style: 'normal',
        },
        { family: 'lexend-exa', file: 'b.woff2', weight: 400, style: 'normal' },
      ]}
      family="lexend-deca"
    />,
  )

  expect(screen.queryByRole('group', { name: 'Weight' })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Style' })).toBeNull()
})

test('shows style controls only for styles available at the selected weight', () => {
  const faces: FontFace[] = [
    {
      family: 'gudeaitalic',
      file: 'gudea-italic-webfont.woff2',
      weight: 400,
      style: 'italic',
    },
    {
      family: 'gudearegular',
      file: 'gudea-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'gudeabold',
      file: 'gudea-bold-webfont.woff2',
      weight: 700,
      style: 'normal',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="gudearegular" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(screen.getByRole('group', { name: 'Style' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '700' }))
  expect(sample.style.fontFamily).toContain('gudeabold')
  expect(screen.queryByRole('group', { name: 'Style' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Italic' })).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: '400' }))
  expect(sample.style.fontFamily).toContain('gudearegular')
  expect(screen.getByRole('group', { name: 'Style' })).toBeTruthy()
})

test('keeps weight and face selection within the selected face label', () => {
  const faces: FontFace[] = [
    {
      family: 'palanquinthin',
      label: 'Standard',
      file: 'palanquin-thin-webfont.woff2',
      weight: 100,
      style: 'normal',
    },
    {
      family: 'palanquinregular',
      label: 'Standard',
      file: 'palanquin-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'palanquin_darkregular',
      label: 'Dark',
      file: 'palanquindark-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'palanquinmedium',
      label: 'Standard',
      file: 'palanquin-medium-webfont.woff2',
      weight: 500,
      style: 'normal',
    },
    {
      family: 'palanquin_darkmedium',
      label: 'Dark',
      file: 'palanquindark-medium-webfont.woff2',
      weight: 500,
      style: 'normal',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="palanquinregular" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('palanquinregular')
  expect(screen.getByRole('button', { name: '100' })).toBeTruthy()
  expect(screen.getByRole('button', { name: '500' })).toBeTruthy()
  expect(
    screen
      .getByRole('button', { name: 'Standard' })
      .getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Dark' }))
  expect(sample.style.fontFamily).toContain('palanquin_darkregular')
  expect(screen.queryByRole('button', { name: '100' })).toBeNull()
  expect(screen.getByRole('button', { name: '500' })).toBeTruthy()
  expect(
    screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: '500' }))
  expect(sample.style.fontFamily).toContain('palanquin_darkmedium')
  expect(
    screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: '400' }))
  expect(sample.style.fontFamily).toContain('palanquin_darkregular')
  expect(
    screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Standard' }))
  expect(sample.style.fontFamily).toContain('palanquinregular')
  expect(screen.getByRole('button', { name: '100' })).toBeTruthy()
})

test('scopes Delius weights to the Unicase face', () => {
  const faces: FontFace[] = [
    {
      family: 'deliusregular',
      label: 'Standard',
      file: 'delius-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'delius_unicaseregular',
      label: 'Unicase',
      file: 'deliusunicase-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'delius_unicasebold',
      label: 'Unicase',
      file: 'deliusunicase-bold-webfont.woff2',
      weight: 700,
      style: 'normal',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="deliusregular" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('deliusregular')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Weight' })).toBeNull()
  expect(
    screen
      .getByRole('button', { name: 'Standard' })
      .getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Unicase' }))
  expect(sample.style.fontFamily).toContain('delius_unicaseregular')
  expect(screen.getByRole('group', { name: 'Weight' })).toBeTruthy()
  expect(screen.getByRole('button', { name: '700' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '700' }))
  expect(sample.style.fontFamily).toContain('delius_unicasebold')
  expect(screen.queryByRole('group', { name: 'Face' })).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: '400' }))
  expect(sample.style.fontFamily).toContain('delius_unicaseregular')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(
    screen
      .getByRole('button', { name: 'Unicase' })
      .getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Standard' }))
  expect(sample.style.fontFamily).toContain('deliusregular')
  expect(screen.queryByRole('group', { name: 'Weight' })).toBeNull()
})

test('PT Sans hides style controls for the Caption face', () => {
  const faces: FontFace[] = [
    {
      family: 'pt_sansregular',
      label: 'Standard',
      file: 'pt_sans-web-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'pt_sansitalic',
      label: 'Standard',
      file: 'pt_sans-web-italic-webfont.woff2',
      weight: 400,
      style: 'italic',
    },
    {
      family: 'pt_sans_captionregular',
      label: 'Caption',
      file: 'pt_sans-caption-web-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'pt_sansbold',
      label: 'Standard',
      file: 'pt_sans-web-bold-webfont.woff2',
      weight: 700,
      style: 'normal',
    },
    {
      family: 'pt_sansbold_italic',
      label: 'Standard',
      file: 'pt_sans-web-bolditalic-webfont.woff2',
      weight: 700,
      style: 'italic',
    },
    {
      family: 'pt_sans_captionbold',
      label: 'Caption',
      file: 'pt_sans-caption-web-bold-webfont.woff2',
      weight: 700,
      style: 'normal',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="pt_sansregular" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('pt_sansregular')
  expect(screen.getByRole('group', { name: 'Style' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Italic' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Caption' }))
  expect(sample.style.fontFamily).toContain('pt_sans_captionregular')
  expect(screen.queryByRole('group', { name: 'Style' })).toBeNull()
  expect(screen.getByRole('button', { name: '700' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '700' }))
  expect(sample.style.fontFamily).toContain('pt_sans_captionbold')
  expect(screen.queryByRole('group', { name: 'Style' })).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Standard' }))
  expect(sample.style.fontFamily).toContain('pt_sansbold')
  expect(screen.getByRole('group', { name: 'Style' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Italic' })).toBeTruthy()
})

test('offers a face control for families sharing weight and style metadata', () => {
  const faces: FontFace[] = [
    {
      family: 'Basalte-Fond',
      label: 'Fond',
      file: 'degheest/Basalte-Fond.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'Basalte-Volume',
      label: 'Volume',
      file: 'degheest/Basalte-Volume.woff2',
      weight: 400,
      style: 'normal',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="Basalte-Fond" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('Basalte-Fond')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Weight' })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Style' })).toBeNull()
  expect(
    screen.getByRole('button', { name: 'Fond' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    screen.getByRole('button', { name: 'Volume' }).getAttribute('aria-pressed'),
  ).toBe('false')

  fireEvent.click(screen.getByRole('button', { name: 'Volume' }))
  expect(sample.style.fontFamily).toContain('Basalte-Volume')
  expect(
    screen.getByRole('button', { name: 'Volume' }).getAttribute('aria-pressed'),
  ).toBe('true')
})

test('offers small caps variants alongside weight and style controls', () => {
  const faces: FontFace[] = [
    {
      family: 'andadaitalic',
      file: 'andada-italic-webfont.woff2',
      weight: 400,
      style: 'italic',
    },
    {
      family: 'andadaregular',
      file: 'andada-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'andadabold',
      file: 'andada-bold-webfont.woff2',
      weight: 700,
      style: 'normal',
    },
    {
      family: 'andadabolditalic',
      file: 'andada-bolditalic-webfont.woff2',
      weight: 700,
      style: 'italic',
    },
    {
      family: 'andada_scitalic',
      file: 'andadasc-italic-webfont.woff2',
      weight: 400,
      style: 'italic',
      variant: 'small-caps',
    },
    {
      family: 'andada_scregular',
      file: 'andadasc-regular-webfont.woff2',
      weight: 400,
      style: 'normal',
      variant: 'small-caps',
    },
    {
      family: 'andada_scbold',
      file: 'andadasc-bold-webfont.woff2',
      weight: 700,
      style: 'normal',
      variant: 'small-caps',
    },
    {
      family: 'andada_scbolditalic',
      file: 'andadasc-bolditalic-webfont.woff2',
      weight: 700,
      style: 'italic',
      variant: 'small-caps',
    },
  ]
  const { container } = render(
    <FontSpecimen faces={faces} family="andadaregular" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('andadaregular')
  expect(screen.getByRole('group', { name: 'Variant' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Small caps' }))
  expect(sample.style.fontFamily).toContain('andada_scregular')
  expect(sample.style.fontStyle).toBe('normal')
  expect(sample.style.fontWeight).toBe('400')

  fireEvent.click(screen.getByRole('button', { name: '700' }))
  expect(sample.style.fontFamily).toContain('andada_scbold')
  expect(sample.style.fontWeight).toBe('700')

  fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(sample.style.fontFamily).toContain('andada_scbolditalic')
  expect(sample.style.fontStyle).toBe('italic')
  expect(sample.style.fontWeight).toBe('700')

  fireEvent.click(screen.getByRole('button', { name: 'Normal' }))
  expect(sample.style.fontFamily).toContain('andadabolditalic')
  expect(sample.style.fontStyle).toBe('italic')
})

test('drives variable font axes and defaults to the roman face', () => {
  const faces: FontFace[] = [
    {
      family: 'fraunces-variable',
      file: 'fraunces-italic-variable.woff2',
      weight: 400,
      weightRange: [100, 900],
      style: 'italic',
      variable: true,
    },
    {
      family: 'fraunces-variable',
      file: 'fraunces-variable.woff2',
      weight: 400,
      weightRange: [100, 900],
      style: 'normal',
      variable: true,
    },
  ]
  const axes = [
    { tag: 'SOFT', min: 0, max: 100, default: 0 },
    { tag: 'WONK', min: 0, max: 1, default: 0 },
    { tag: 'wght', min: 100, max: 900, default: 400 },
  ]
  const { container } = render(
    <FontSpecimen axes={axes} faces={faces} family="fraunces-variable" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('fraunces-variable')
  expect(sample.style.fontStyle).toBe('normal')
  expect(sample.style.fontWeight).toBe('400')
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /wght["'] 400/,
  )
  expect(screen.getByRole('group', { name: 'Variable axes' })).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Weight' })).toBeNull()
  expect(
    screen.getByRole('button', { name: 'Roman' }).getAttribute('aria-pressed'),
  ).toBe('true')

  const wonk = screen.getByRole('switch', {
    name: /Wonk/,
  }) as HTMLInputElement
  expect(screen.queryByRole('slider', { name: /Wonk/ })).toBeNull()
  expect(wonk.checked).toBe(false)
  fireEvent.click(wonk)
  expect(wonk.checked).toBe(true)
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /WONK["'] 1/,
  )
  fireEvent.click(wonk)
  expect(wonk.checked).toBe(false)
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /WONK["'] 0/,
  )

  const weight = screen.getByRole('slider', { name: /Weight/ })
  fireEvent.change(weight, { target: { value: '700' } })
  expect(sample.style.fontWeight).toBe('700')
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /wght["'] 700/,
  )

  const softness = screen.getByRole('slider', { name: /Softness/ })
  fireEvent.change(softness, { target: { value: '60' } })
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /SOFT["'] 60/,
  )
  expect(
    screen.getByRole('slider', { name: /Weight/ }).getAttribute('value'),
  ).toBe('700')

  fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(sample.style.fontStyle).toBe('italic')
  expect(sample.style.fontFamily).toContain('fraunces-variable')
  expect(sample.style.fontWeight).toBe('700')
})

test('disables Wonk below the optical size where it applies', () => {
  const faces: FontFace[] = [
    {
      family: 'fraunces-variable',
      file: 'fraunces-variable.woff2',
      weight: 400,
      weightRange: [100, 900],
      style: 'normal',
      variable: true,
    },
  ]
  const axes = [
    { tag: 'WONK', min: 0, max: 1, default: 0 },
    { tag: 'opsz', min: 9, max: 144, default: 48 },
    { tag: 'wght', min: 100, max: 900, default: 400 },
  ]
  render(<FontSpecimen axes={axes} faces={faces} family="fraunces-variable" />)

  const wonk = screen.getByRole('switch', {
    name: /Wonk/,
  }) as HTMLInputElement
  const opticalSize = screen.getByRole('slider', { name: /Optical size/ })

  expect(wonk.disabled).toBe(false)
  expect(screen.queryByText('Needs optical size 22+')).toBeNull()

  fireEvent.change(opticalSize, { target: { value: '21' } })
  expect(wonk.disabled).toBe(true)
  expect(wonk.getAttribute('aria-describedby')).toBeTruthy()
  expect(screen.getByText('Needs optical size 22+')).toBeTruthy()

  fireEvent.change(opticalSize, { target: { value: '22' } })
  expect(wonk.disabled).toBe(false)
  expect(screen.queryByText('Needs optical size 22+')).toBeNull()
})

test('offers static italic styles alongside a variable roman face', () => {
  const faces: FontFace[] = [
    {
      family: 'league_gothicitalic',
      label: 'Standard',
      file: 'leaguegothic-italic-webfont.woff2',
      weight: 400,
      style: 'italic',
    },
    {
      family: 'league_gothiccondensed_italic',
      label: 'Condensed',
      file: 'leaguegothic-condenseditalic-webfont.woff2',
      weight: 400,
      style: 'italic',
    },
    {
      family: 'league-gothic-variable',
      label: 'Variable',
      file: 'league-gothic-variable.woff2',
      weight: 400,
      style: 'normal',
      variable: true,
    },
  ]
  const axes = [{ tag: 'wdth', min: 75, max: 100, default: 100 }]
  const { container } = render(
    <FontSpecimen axes={axes} faces={faces} family="league-gothic-variable" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('league-gothic-variable')
  expect(screen.getByRole('slider', { name: /Width/ })).toBeTruthy()
  expect(screen.getByRole('group', { name: 'Style' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Italic' }))
  expect(sample.style.fontFamily).toContain('league_gothicitalic')
  expect(sample.style.fontStyle).toBe('italic')
  expect(screen.queryByRole('slider', { name: /Width/ })).toBeNull()
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(
    screen
      .getByRole('button', { name: 'Standard' })
      .getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Condensed' }))
  expect(sample.style.fontFamily).toContain('league_gothiccondensed_italic')

  fireEvent.click(screen.getByRole('button', { name: 'Roman' }))
  expect(sample.style.fontFamily).toContain('league-gothic-variable')
  expect(sample.style.fontStyle).toBe('normal')
  expect(screen.getByRole('slider', { name: /Width/ })).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Face' })).toBeNull()
})

test('switches between variable faces sharing weight and style metadata', () => {
  const faces: FontFace[] = [
    {
      family: 'lexend-deca-variable',
      label: 'Deca',
      file: 'lexend-deca-variable.woff2',
      weight: 400,
      weightRange: [100, 900],
      style: 'normal',
      variable: true,
    },
    {
      family: 'lexend-exa-variable',
      label: 'Exa',
      file: 'lexend-exa-variable.woff2',
      weight: 400,
      weightRange: [100, 900],
      style: 'normal',
      variable: true,
    },
    {
      family: 'lexend-giga-variable',
      label: 'Giga',
      file: 'lexend-giga-variable.woff2',
      weight: 400,
      weightRange: [100, 900],
      style: 'normal',
      variable: true,
    },
  ]
  const axes = [{ tag: 'wght', min: 100, max: 900, default: 400 }]
  const { container } = render(
    <FontSpecimen axes={axes} faces={faces} family="lexend-deca-variable" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontFamily).toContain('lexend-deca-variable')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(
    screen.getByRole('button', { name: 'Deca' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(screen.getByRole('slider', { name: /Weight/ })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Exa' }))
  expect(sample.style.fontFamily).toContain('lexend-exa-variable')
  expect(screen.getByRole('slider', { name: /Weight/ })).toBeTruthy()
  expect(
    screen.getByRole('button', { name: 'Exa' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.change(screen.getByRole('slider', { name: /Weight/ }), {
    target: { value: '700' },
  })
  expect(sample.style.fontWeight).toBe('700')
  expect(
    screen.getByRole('button', { name: 'Exa' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Deca' }))
  expect(sample.style.fontFamily).toContain('lexend-deca-variable')
  expect(screen.getByRole('slider', { name: /Weight/ })).toBeTruthy()
})

test('shows face controls at every Yaldevi weight and preserves the weight when switching', () => {
  const faces: FontFace[] = [
    {
      family: 'yaldevi_jaffnaextralight',
      label: 'Jaffna',
      file: 'j200.woff2',
      weight: 200,
      style: 'normal',
    },
    {
      family: 'yaldevi-variable',
      label: 'Colombo',
      file: 'v.woff2',
      weight: 400,
      weightRange: [200, 700],
      style: 'normal',
      variable: true,
    },
    {
      family: 'yaldevi_jaffnaregular',
      label: 'Jaffna',
      file: 'j400.woff2',
      weight: 400,
      style: 'normal',
    },
    {
      family: 'yaldevi_jaffnamedium',
      label: 'Jaffna',
      file: 'j500.woff2',
      weight: 500,
      style: 'normal',
    },
    {
      family: 'yaldevi_jaffnabold',
      label: 'Jaffna',
      file: 'j700.woff2',
      weight: 700,
      style: 'normal',
    },
  ]
  const axes = [{ tag: 'wght', min: 200, max: 700, default: 400 }]
  const { container } = render(
    <FontSpecimen axes={axes} faces={faces} family="yaldevi-variable" />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement
  const weightSlider = () =>
    screen.getByRole('slider', { name: /Weight/ }) as HTMLInputElement

  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(
    screen
      .getByRole('button', { name: 'Colombo' })
      .getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Jaffna' }))
  expect(sample.style.fontFamily).toContain('yaldevi_jaffnaregular')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '200' }))
  expect(sample.style.fontFamily).toContain('yaldevi_jaffnaextralight')
  expect(sample.style.fontWeight).toBe('200')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Colombo' }))
  expect(sample.style.fontFamily).toContain('yaldevi-variable')
  expect(sample.style.fontWeight).toBe('200')
  expect(weightSlider().value).toBe('200')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()
  expect(
    screen
      .getByRole('button', { name: 'Colombo' })
      .getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.change(weightSlider(), { target: { value: '650' } })
  expect(sample.style.fontWeight).toBe('650')
  expect(screen.getByRole('group', { name: 'Face' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Jaffna' }))
  expect(sample.style.fontFamily).toContain('yaldevi_jaffnabold')
  expect(sample.style.fontWeight).toBe('700')
})

test('shows only axis sliders for a single variable face', () => {
  render(
    <FontSpecimen
      axes={[{ tag: 'wght', min: 200, max: 900, default: 400 }]}
      faces={[
        {
          family: 'league-spartan-variable',
          file: 'league-spartan-variable.woff2',
          weight: 400,
          weightRange: [200, 900],
          style: 'normal',
          variable: true,
        },
      ]}
      family="league-spartan-variable"
    />,
  )

  expect(screen.getByRole('group', { name: 'Variable axes' })).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Weight' })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Style' })).toBeNull()
  expect(screen.getByRole('slider', { name: /Weight/ })).toBeTruthy()
})

test('supports a width-only variable face without a weight axis', () => {
  const { container } = render(
    <FontSpecimen
      axes={[{ tag: 'wdth', min: 75, max: 100, default: 100 }]}
      faces={[
        {
          family: 'league-gothic-variable',
          file: 'league-gothic-variable.woff2',
          weight: 400,
          style: 'normal',
          variable: true,
        },
      ]}
      family="league-gothic-variable"
    />,
  )
  const sample = container.querySelector('p') as HTMLParagraphElement

  expect(sample.style.fontWeight).toBe('400')
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /wdth["'] 100/,
  )

  const width = screen.getByRole('slider', { name: /Width/ })
  fireEvent.change(width, { target: { value: '80' } })
  expect(sample.style.getPropertyValue('font-variation-settings')).toMatch(
    /wdth["'] 80/,
  )
})
