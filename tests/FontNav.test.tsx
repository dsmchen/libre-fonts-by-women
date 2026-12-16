// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { FontNav } from '@/components/FontNav'
import type { NavFont } from '@/components/FontNav'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

const previous: NavFont = {
  id: 'acrata',
  name: 'Ácrata',
  specimenFamily: 'acrata',
}
const next: NavFont = { id: 'bitter', name: 'Bitter' }

beforeEach(() => {
  push.mockClear()
})

afterEach(cleanup)

test('renders previous and next links with key shortcuts', () => {
  render(<FontNav next={next} previous={previous} />)

  const previousLink = screen.getByRole('link', {
    name: /Previous.*Ácrata/,
  })
  const nextLink = screen.getByRole('link', { name: /Next.*Bitter/ })

  expect(previousLink.getAttribute('href')).toBe('/fonts/acrata/')
  expect(previousLink.getAttribute('aria-keyshortcuts')).toBe('ArrowLeft')
  expect(nextLink.getAttribute('href')).toBe('/fonts/bitter/')
  expect(nextLink.getAttribute('aria-keyshortcuts')).toBe('ArrowRight')
  expect(screen.getByText('Ácrata').style.fontFamily).toContain('acrata')
  expect(screen.getByText('Bitter').style.fontFamily).toBe('')
})

test('renders only the available navigation side', () => {
  const { rerender } = render(<FontNav next={next} />)

  expect(screen.getAllByRole('link')).toHaveLength(1)
  expect(screen.getByRole('link', { name: /Next.*Bitter/ })).toBeTruthy()

  rerender(<FontNav previous={previous} />)
  expect(screen.getAllByRole('link')).toHaveLength(1)
  expect(screen.getByRole('link', { name: /Previous.*Ácrata/ })).toBeTruthy()
})

test('renders no links without neighbours', () => {
  render(<FontNav />)

  expect(screen.queryAllByRole('link')).toHaveLength(0)
})

test('ArrowLeft and ArrowRight navigate to previous and next fonts', () => {
  render(<FontNav next={next} previous={previous} />)

  fireEvent.keyDown(window, { key: 'ArrowLeft' })
  expect(push).toHaveBeenCalledWith('/fonts/acrata/')

  push.mockClear()
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  expect(push).toHaveBeenCalledWith('/fonts/bitter/')
})

test('does not navigate when the neighbour is missing', () => {
  render(<FontNav next={next} />)

  fireEvent.keyDown(window, { key: 'ArrowLeft' })

  expect(push).not.toHaveBeenCalled()
})

test('ignores other keys and modifier or repeated presses', () => {
  render(<FontNav next={next} previous={previous} />)

  fireEvent.keyDown(window, { key: 'Enter' })
  for (const init of [
    { metaKey: true },
    { ctrlKey: true },
    { altKey: true },
    { shiftKey: true },
    { repeat: true },
  ]) {
    fireEvent.keyDown(window, { key: 'ArrowLeft', ...init })
  }

  expect(push).not.toHaveBeenCalled()
})

test('ignores arrow keys while typing', () => {
  render(<FontNav next={next} previous={previous} />)
  const input = document.createElement('input')
  const textbox = document.createElement('div')
  textbox.setAttribute('role', 'textbox')
  document.body.append(input, textbox)

  fireEvent.keyDown(input, { key: 'ArrowLeft' })
  fireEvent.keyDown(textbox, { key: 'ArrowRight' })

  input.remove()
  textbox.remove()
  expect(push).not.toHaveBeenCalled()
})

test('removes the keyboard listener on unmount', () => {
  const { unmount } = render(<FontNav next={next} previous={previous} />)

  unmount()
  fireEvent.keyDown(window, { key: 'ArrowLeft' })

  expect(push).not.toHaveBeenCalled()
})
