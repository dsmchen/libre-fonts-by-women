'use client'

import { useEffect, useState } from 'react'
import { Dropdown } from './Dropdown'
import {
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  applyThemePreference,
  isThemePreference,
  readThemePreference,
  writeThemePreference,
} from '@/lib/theme'
import type { ThemePreference } from '@/lib/theme'

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      {theme === 'light' ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </>
      ) : theme === 'dark' ? (
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  )
}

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

  const options = THEME_OPTIONS.map((option) => ({
    ...option,
    icon: <ThemeIcon theme={option.value} />,
  }))

  return (
    <Dropdown
      ariaLabel="Color theme"
      onChange={choose}
      options={options}
      trigger={
        <>
          <ThemeIcon theme={preference} />
          <span className="hidden sm:inline">Theme</span>
        </>
      }
      value={preference}
    />
  )
}
