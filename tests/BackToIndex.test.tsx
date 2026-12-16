// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { BackToIndex } from '@/components/BackToIndex'
import { INDEX_URL_KEY } from '@/lib/font-index'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

function setReferrer(referrer: string) {
  vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer)
}

function spyHistoryBack() {
  return vi.spyOn(window.history, 'back').mockImplementation(() => {})
}

beforeEach(() => {
  window.history.replaceState(null, '', '/fonts/bitter/')
  sessionStorage.clear()
  push.mockClear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
})

test('returns via history.back when coming from the index', () => {
  const back = spyHistoryBack()
  setReferrer('http://localhost:3000/')
  render(<BackToIndex />)

  const link = screen.getByRole('link', { name: /All fonts/ })
  expect(link.getAttribute('href')).toBe('/')
  expect(fireEvent.click(link)).toBe(false)
  expect(back).toHaveBeenCalledTimes(1)
  expect(push).not.toHaveBeenCalled()
})

test('restores the stored index URL when the referrer is not the index', () => {
  const back = spyHistoryBack()
  setReferrer('http://localhost:3000/fonts/other/')
  sessionStorage.setItem(INDEX_URL_KEY, '/?q=bitter&sort=designer')
  render(<BackToIndex />)

  expect(fireEvent.click(screen.getByRole('link'))).toBe(false)
  expect(push).toHaveBeenCalledWith('/?q=bitter&sort=designer')
  expect(back).not.toHaveBeenCalled()
})

test('falls through to the index when nothing is stored', () => {
  const back = spyHistoryBack()
  setReferrer('')
  sessionStorage.clear()
  render(<BackToIndex />)

  expect(fireEvent.click(screen.getByRole('link'))).toBe(true)
  expect(back).not.toHaveBeenCalled()
  expect(push).not.toHaveBeenCalled()
})

test('ignores stored URLs that are not site-relative paths', () => {
  const back = spyHistoryBack()
  setReferrer('http://localhost:3000/fonts/other/')
  sessionStorage.setItem(INDEX_URL_KEY, 'https://example.com/')
  render(<BackToIndex />)

  expect(fireEvent.click(screen.getByRole('link'))).toBe(true)
  expect(back).not.toHaveBeenCalled()
  expect(push).not.toHaveBeenCalled()
})

test('handles unavailable session storage', () => {
  const back = spyHistoryBack()
  setReferrer('')
  vi.spyOn(sessionStorage, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  render(<BackToIndex />)

  expect(() => fireEvent.click(screen.getByRole('link'))).not.toThrow()
  expect(back).not.toHaveBeenCalled()
  expect(push).not.toHaveBeenCalled()
})

test('leaves modified and non-primary clicks alone', () => {
  const back = spyHistoryBack()
  setReferrer('http://localhost:3000/')
  sessionStorage.setItem(INDEX_URL_KEY, '/?q=bitter')
  render(<BackToIndex />)
  const link = screen.getByRole('link')

  for (const init of [
    { metaKey: true },
    { ctrlKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
  ]) {
    expect(fireEvent.click(link, init)).toBe(true)
  }

  expect(back).not.toHaveBeenCalled()
  expect(push).not.toHaveBeenCalled()
})

test('leaves clicks that were already prevented alone', () => {
  const back = spyHistoryBack()
  setReferrer('http://localhost:3000/')
  render(<BackToIndex />)
  const link = screen.getByRole('link')
  link.addEventListener('click', (event) => event.preventDefault())

  expect(fireEvent.click(link)).toBe(false)
  expect(back).not.toHaveBeenCalled()
  expect(push).not.toHaveBeenCalled()
})
