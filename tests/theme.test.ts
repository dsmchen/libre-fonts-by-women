// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import {
  THEMES,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  applyThemePreference,
  isThemePreference,
  readThemePreference,
  writeThemePreference,
} from '@/lib/theme'

afterEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

test('recognises only the supported theme preferences', () => {
  for (const theme of THEMES) {
    expect(isThemePreference(theme)).toBe(true)
  }
  expect(isThemePreference('dark')).toBe(true)
  expect(isThemePreference('midnight')).toBe(false)
  expect(isThemePreference('')).toBe(false)
  expect(isThemePreference(null)).toBe(false)
  expect(isThemePreference(undefined)).toBe(false)
})

test('readThemePreference defaults to system', () => {
  expect(readThemePreference()).toBe('system')

  localStorage.setItem(THEME_STORAGE_KEY, 'bogus')
  expect(readThemePreference()).toBe('system')
})

test('readThemePreference returns a stored preference', () => {
  writeThemePreference('dark')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  expect(readThemePreference()).toBe('dark')
})

test('readThemePreference defaults to system when storage throws', () => {
  const storage = {
    getItem() {
      throw new Error('blocked')
    },
  }

  expect(readThemePreference(storage)).toBe('system')
})

test('writeThemePreference ignores storage errors', () => {
  const storage = {
    setItem() {
      throw new Error('blocked')
    },
  }

  expect(() => writeThemePreference('light', storage)).not.toThrow()
})

test('applyThemePreference sets the data-theme attribute', () => {
  applyThemePreference('dark')
  expect(document.documentElement.dataset.theme).toBe('dark')

  applyThemePreference('light')
  expect(document.documentElement.dataset.theme).toBe('light')

  applyThemePreference('system')
  expect(document.documentElement.dataset.theme).toBe('system')
})

test('the init script applies a stored preference before paint', () => {
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')

  new Function(THEME_INIT_SCRIPT)()

  expect(document.documentElement.dataset.theme).toBe('dark')
})

test('the init script falls back to system for missing or invalid values', () => {
  new Function(THEME_INIT_SCRIPT)()
  expect(document.documentElement.dataset.theme).toBe('system')

  delete document.documentElement.dataset.theme
  localStorage.setItem(THEME_STORAGE_KEY, 'bogus')
  new Function(THEME_INIT_SCRIPT)()
  expect(document.documentElement.dataset.theme).toBe('system')
})
