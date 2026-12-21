// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { FontFilters } from '@/components/FontFilters'

afterEach(cleanup)

function renderFilters(
  overrides: Partial<Parameters<typeof FontFilters>[0]> = {},
) {
  const noop = () => {}

  return render(
    <FontFilters
      category=""
      count={93}
      onCategoryChange={noop}
      onQueryChange={noop}
      onScriptChange={noop}
      onSortChange={noop}
      query=""
      script=""
      scriptOptions={['Latin', 'Cyrillic']}
      sort="name"
      total={93}
      {...overrides}
    />,
  )
}

test('search input exposes valid aria-keyshortcuts', () => {
  renderFilters()
  const input = screen.getByRole('searchbox')

  expect(input.getAttribute('aria-keyshortcuts')).toBe(
    'Meta+K Control+K Escape',
  )
})

test('Meta+K focuses and selects the search query', () => {
  renderFilters({ query: 'bitter' })
  const input = screen.getByRole('searchbox') as HTMLInputElement
  input.blur()
  expect(document.activeElement).not.toBe(input)

  fireEvent.keyDown(window, { key: 'k', metaKey: true })

  expect(document.activeElement).toBe(input)
  expect(input.selectionStart).toBe(0)
  expect(input.selectionEnd).toBe('bitter'.length)
})

test('Control+K focuses and selects the search query', () => {
  renderFilters({ query: 'bitter' })
  const input = screen.getByRole('searchbox') as HTMLInputElement
  input.blur()

  fireEvent.keyDown(window, { key: 'K', ctrlKey: true })

  expect(document.activeElement).toBe(input)
  expect(input.selectionStart).toBe(0)
  expect(input.selectionEnd).toBe('bitter'.length)
})

test('the focus shortcut ignores Alt and Shift', () => {
  renderFilters()
  const input = screen.getByRole('searchbox')
  input.blur()

  fireEvent.keyDown(window, { key: 'k', metaKey: true, altKey: true })
  expect(document.activeElement).not.toBe(input)

  fireEvent.keyDown(window, { key: 'k', metaKey: true, shiftKey: true })
  expect(document.activeElement).not.toBe(input)
})

test('Escape clears a non-empty query without leaving the field', () => {
  const onQueryChange = vi.fn()
  renderFilters({ query: 'bitter', onQueryChange })
  const input = screen.getByRole('searchbox')
  input.focus()

  fireEvent.keyDown(input, { key: 'Escape' })

  expect(onQueryChange).toHaveBeenCalledWith('')
  expect(document.activeElement).toBe(input)
})

test('Escape blurs the search field when the query is empty', () => {
  renderFilters()
  const input = screen.getByRole('searchbox')
  input.focus()
  expect(document.activeElement).toBe(input)

  fireEvent.keyDown(input, { key: 'Escape' })

  expect(document.activeElement).not.toBe(input)
})

test('"/" focuses the search field from the page', () => {
  renderFilters()
  const input = screen.getByRole('searchbox')

  fireEvent.keyDown(document.body, { key: '/' })

  expect(document.activeElement).toBe(input)
})

test('"/" is left alone while typing in the search field', () => {
  renderFilters()
  const input = screen.getByRole('searchbox') as HTMLInputElement
  input.focus()
  const event = new KeyboardEvent('keydown', {
    key: '/',
    bubbles: true,
    cancelable: true,
  })

  input.dispatchEvent(event)

  expect(event.defaultPrevented).toBe(false)
})

test('modified "/" does not steal focus', () => {
  renderFilters()
  const input = screen.getByRole('searchbox')
  input.blur()

  fireEvent.keyDown(document.body, { key: '/', ctrlKey: true })

  expect(document.activeElement).not.toBe(input)
})

test('script dropdown opens, selects an option and closes', () => {
  const onScriptChange = vi.fn()
  renderFilters({ onScriptChange })
  const trigger = screen.getByRole('button', {
    name: 'Filter by script: All scripts',
  })

  fireEvent.click(trigger)

  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(
    screen
      .getByRole('menuitemradio', { name: 'All scripts' })
      .getAttribute('aria-checked'),
  ).toBe('true')
  const latin = screen.getByRole('menuitemradio', { name: 'Latin' })
  expect(latin.getAttribute('aria-checked')).toBe('false')

  fireEvent.click(latin)

  expect(onScriptChange).toHaveBeenCalledWith('Latin')
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('sort dropdown selects an option and closes on Escape', () => {
  const onSortChange = vi.fn()
  renderFilters({ onSortChange })
  const trigger = screen.getByRole('button', {
    name: 'Sort fonts: Name A–Z',
  })

  fireEvent.click(trigger)
  expect(
    screen
      .getByRole('menuitemradio', { name: 'Name A–Z' })
      .getAttribute('aria-checked'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Designer' }))
  expect(onSortChange).toHaveBeenCalledWith('designer')

  fireEvent.click(trigger)
  const current = screen.getByRole('menuitemradio', { name: 'Name A–Z' })
  expect(document.activeElement).toBe(current)

  fireEvent.keyDown(current, { key: 'Escape' })
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('rotates the chevron while a dropdown is open', () => {
  renderFilters()
  const trigger = screen.getByRole('button', {
    name: 'Filter by script: All scripts',
  })
  const chevron = () => trigger.querySelector('svg')?.getAttribute('class')

  expect(chevron()).not.toContain('rotate-180')

  fireEvent.click(trigger)
  expect(chevron()).toContain('rotate-180')

  fireEvent.keyDown(
    screen.getByRole('menuitemradio', { name: 'All scripts' }),
    {
      key: 'Escape',
    },
  )
  expect(chevron()).not.toContain('rotate-180')
})
