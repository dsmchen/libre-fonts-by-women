// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { THEME_STORAGE_KEY } from '@/lib/theme'

afterEach(() => {
  cleanup()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

test('defaults to system when nothing is stored', () => {
  render(<ThemeSwitcher />)

  expect(document.documentElement.dataset.theme).toBe('system')
  expect(
    screen.getByRole('button', { name: 'System' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    screen.getByRole('button', { name: 'Light' }).getAttribute('aria-pressed'),
  ).toBe('false')
  expect(
    screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed'),
  ).toBe('false')
})

test('restores a stored preference on mount', () => {
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')

  render(<ThemeSwitcher />)

  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(
    screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    screen.getByRole('button', { name: 'System' }).getAttribute('aria-pressed'),
  ).toBe('false')
})

test('switches theme and persists the choice', () => {
  render(<ThemeSwitcher />)

  fireEvent.click(screen.getByRole('button', { name: 'Light' }))
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  expect(
    screen.getByRole('button', { name: 'Light' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'Dark' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  expect(
    screen.getByRole('button', { name: 'Dark' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'System' }))
  expect(document.documentElement.dataset.theme).toBe('system')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system')
  expect(
    screen.getByRole('button', { name: 'System' }).getAttribute('aria-pressed'),
  ).toBe('true')
})

test('follows preference changes from another tab', () => {
  render(<ThemeSwitcher />)

  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: 'light',
      }),
    )
  })

  expect(document.documentElement.dataset.theme).toBe('light')
  expect(
    screen.getByRole('button', { name: 'Light' }).getAttribute('aria-pressed'),
  ).toBe('true')

  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: 'bogus',
      }),
    )
  })

  expect(document.documentElement.dataset.theme).toBe('system')
  expect(
    screen.getByRole('button', { name: 'System' }).getAttribute('aria-pressed'),
  ).toBe('true')
})
