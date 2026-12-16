// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { FontDescription } from '@/components/FontDescription'

afterEach(cleanup)

test('renders plain text when there are no parts', () => {
  const { container } = render(<FontDescription text="A slab serif." />)

  expect(container.textContent).toBe('A slab serif.')
  expect(container.querySelector('span')).toBeNull()
})

test('marks only the language parts while preserving the verbatim text', () => {
  const text = 'Une description. A slab serif.'
  const { container } = render(
    <FontDescription
      parts={[
        { text: 'Une description. ', lang: 'fr' },
        { text: 'A slab serif.' },
      ]}
      text={text}
    />,
  )

  const french = container.querySelector('span')
  expect(french?.getAttribute('lang')).toBe('fr')
  expect(french?.textContent).toBe('Une description. ')
  expect(container.textContent).toBe(text)
  expect(container.querySelectorAll('span')).toHaveLength(1)
})
