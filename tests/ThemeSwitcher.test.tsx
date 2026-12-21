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

function trigger() {
  return screen.getByRole('button', { name: 'Color theme' })
}

function option(name: 'System' | 'Light' | 'Dark') {
  return screen.getByRole('menuitemradio', { name })
}

function openMenu() {
  fireEvent.click(trigger())
}

test('renders a closed dropdown that defaults to system', () => {
  render(<ThemeSwitcher />)

  expect(document.documentElement.dataset.theme).toBe('system')
  expect(trigger().getAttribute('aria-expanded')).toBe('false')
  expect(screen.queryByRole('menu')).toBeNull()

  openMenu()

  expect(trigger().getAttribute('aria-expanded')).toBe('true')
  expect(option('System').getAttribute('aria-checked')).toBe('true')
  expect(option('Light').getAttribute('aria-checked')).toBe('false')
  expect(option('Dark').getAttribute('aria-checked')).toBe('false')
})

test('restores a stored preference on mount', () => {
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')

  render(<ThemeSwitcher />)
  openMenu()

  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(option('Dark').getAttribute('aria-checked')).toBe('true')
  expect(option('System').getAttribute('aria-checked')).toBe('false')
})

test('switches theme, persists the choice and closes the menu', () => {
  render(<ThemeSwitcher />)
  openMenu()

  fireEvent.click(option('Light'))
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger())

  openMenu()
  expect(option('Light').getAttribute('aria-checked')).toBe('true')
  fireEvent.click(option('Dark'))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

  openMenu()
  fireEvent.click(option('System'))
  expect(document.documentElement.dataset.theme).toBe('system')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system')
})

test('closes when clicking outside but not inside the menu', () => {
  render(<ThemeSwitcher />)
  openMenu()
  const menu = screen.getByRole('menu')

  fireEvent.mouseDown(menu)
  expect(screen.getByRole('menu')).toBeTruthy()

  fireEvent.mouseDown(document.body)
  expect(screen.queryByRole('menu')).toBeNull()
})

test('supports arrow keys, Home, End and Escape', () => {
  render(<ThemeSwitcher />)

  act(() => {
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' })
  })
  expect(screen.getByRole('menu')).toBeTruthy()
  expect(document.activeElement).toBe(option('System'))

  fireEvent.keyDown(option('System'), { key: 'ArrowDown' })
  expect(document.activeElement).toBe(option('Light'))

  fireEvent.keyDown(option('Light'), { key: 'ArrowDown' })
  expect(document.activeElement).toBe(option('Dark'))

  fireEvent.keyDown(option('Dark'), { key: 'ArrowDown' })
  expect(document.activeElement).toBe(option('System'))

  fireEvent.keyDown(option('System'), { key: 'ArrowUp' })
  expect(document.activeElement).toBe(option('Dark'))

  fireEvent.keyDown(option('Dark'), { key: 'Home' })
  expect(document.activeElement).toBe(option('System'))

  fireEvent.keyDown(option('System'), { key: 'End' })
  expect(document.activeElement).toBe(option('Dark'))

  fireEvent.keyDown(option('Dark'), { key: 'Escape' })
  expect(screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(trigger())
})

test('applies theme changes synchronously for the CSS color swap', () => {
  render(<ThemeSwitcher />)
  openMenu()
  fireEvent.click(option('Dark'))

  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
})

test('follows preference changes from another tab', () => {
  render(<ThemeSwitcher />)
  openMenu()

  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: 'light',
      }),
    )
  })

  expect(document.documentElement.dataset.theme).toBe('light')
  expect(option('Light').getAttribute('aria-checked')).toBe('true')

  act(() => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: THEME_STORAGE_KEY,
        newValue: 'bogus',
      }),
    )
  })

  expect(document.documentElement.dataset.theme).toBe('system')
  expect(option('System').getAttribute('aria-checked')).toBe('true')
})
