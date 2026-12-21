// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { FontSpecimen } from '@/components/FontSpecimen'

const SAMPLE = 'The quick brown fox jumps over the lazy dog'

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
