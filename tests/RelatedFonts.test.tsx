// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { RelatedFonts } from '@/components/RelatedFonts'

afterEach(cleanup)

test('renders nothing without related fonts', () => {
  const { container } = render(
    <RelatedFonts fonts={[]} id="related" title="Related fonts" />,
  )

  expect(container.innerHTML).toBe('')
})

test('renders links, heading id and specimen styles', () => {
  render(
    <RelatedFonts
      fonts={[
        {
          id: 'degheest-louise',
          name: 'Degheest Louise',
          specimenFamily: 'degheestlouise',
        },
        { id: 'bitter', name: 'Bitter' },
      ]}
      id="related-fonts"
      title="In the same family"
    />,
  )

  expect(screen.getByRole('heading', { name: 'In the same family' }).id).toBe(
    'related-fonts',
  )
  const links = screen.getAllByRole('link')
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '/fonts/degheest-louise/',
    '/fonts/bitter/',
  ])
  expect(screen.getByText('Degheest Louise').style.fontFamily).toContain(
    'degheestlouise',
  )
  expect(screen.getByText('Bitter').style.fontFamily).toBe('')
})
