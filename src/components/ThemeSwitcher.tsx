'use client'

import { useEffect, useState } from 'react'
import {
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  applyThemePreference,
  isThemePreference,
  readThemePreference,
  writeThemePreference,
} from '@/lib/theme'
import type { ThemePreference } from '@/lib/theme'

export function ThemeSwitcher() {
  const [preference, setPreference] = useState<ThemePreference>('system')

  useEffect(() => {
    const stored = readThemePreference()
    // oxlint-disable-next-line react/set-state-in-effect -- read stored preference after mount
    setPreference(stored)
    applyThemePreference(stored)

    function onStorage(event: StorageEvent) {
      if (event.key !== null && event.key !== THEME_STORAGE_KEY) return
      const next = isThemePreference(event.newValue) ? event.newValue : 'system'
      setPreference(next)
      applyThemePreference(next)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function choose(value: ThemePreference) {
    setPreference(value)
    applyThemePreference(value)
    writeThemePreference(value)
  }

  return (
    <div
      aria-label="Color theme"
      className="flex items-center border border-rule p-0.5 text-[0.6rem] uppercase tracking-[0.14em]"
      role="group"
    >
      {THEME_OPTIONS.map((option) => (
        <button
          aria-pressed={preference === option.value}
          className="px-2 py-1 text-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
          key={option.value}
          onClick={() => choose(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
