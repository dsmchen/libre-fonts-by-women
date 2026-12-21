'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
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
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)
  const triggerId = useId()
  const menuId = useId()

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

  useEffect(() => {
    if (!open) return
    const menu = menuRef.current
    const current =
      menu?.querySelector<HTMLElement>('[aria-checked="true"]') ??
      menu?.querySelector<HTMLElement>('[role="menuitemradio"]')
    current?.focus()

    function onMouseDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [open])

  function choose(value: ThemePreference) {
    setPreference(value)
    applyThemePreference(value)
    writeThemePreference(value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function menuItems() {
    return [
      ...(menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitemradio"]',
      ) ?? []),
    ]
  }

  function moveFocus(offset: 1 | -1) {
    const items = menuItems()
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next =
      index === -1 ? 0 : (index + offset + items.length) % items.length
    items[next]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
      return
    }

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(true)
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveFocus(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveFocus(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      menuItems()[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const items = menuItems()
      items[items.length - 1]?.focus()
    }
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false)
        }
      }}
      onKeyDown={onKeyDown}
      ref={containerRef}
    >
      <button
        aria-controls={menuId}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Color theme"
        className="flex items-center gap-1.5 border border-rule px-2 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink aria-expanded:border-ink aria-expanded:bg-ink aria-expanded:text-paper"
        id={triggerId}
        onClick={() => setOpen((value) => !value)}
        ref={triggerRef}
        type="button"
      >
        <ThemeIcon theme={preference} />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {open ? (
        <ul
          aria-labelledby={triggerId}
          className="absolute right-0 top-full z-20 mt-2 min-w-36 border border-rule bg-paper p-1.5"
          id={menuId}
          ref={menuRef}
          role="menu"
        >
          {THEME_OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                aria-checked={preference === option.value}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs transition-colors hover:bg-ink/5 aria-checked:bg-ink/5"
                onClick={() => choose(option.value)}
                role="menuitemradio"
                tabIndex={-1}
                type="button"
              >
                <ThemeIcon theme={option.value} />
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
