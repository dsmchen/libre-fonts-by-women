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
