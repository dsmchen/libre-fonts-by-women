export const THEMES = ['system', 'light', 'dark'] as const

export type ThemePreference = (typeof THEMES)[number]

export const THEME_STORAGE_KEY = 'lfw-theme'

export const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference
  label: string
}> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export function isThemePreference(value: unknown): value is ThemePreference {
  return (
    typeof value === 'string' && (THEMES as readonly string[]).includes(value)
  )
}

export function readThemePreference(
  storage?: Pick<Storage, 'getItem'>,
): ThemePreference {
  try {
    const target = storage ?? window.localStorage
    const stored = target.getItem(THEME_STORAGE_KEY)
    return isThemePreference(stored) ? stored : 'system'
  } catch {
    return 'system'
  }
}

export function writeThemePreference(
  preference: ThemePreference,
  storage?: Pick<Storage, 'setItem'>,
) {
  try {
    const target = storage ?? window.localStorage
    target.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    // Storage can be unavailable; the choice still applies to this page.
  }
}

export function applyThemePreference(
  preference: ThemePreference,
  root: HTMLElement = document.documentElement,
) {
  root.dataset.theme = preference
}

/**
 * Runs before the rest of the document paints so a stored light/dark choice
 * does not flash the default light theme first.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});document.documentElement.dataset.theme=t==="light"||t==="dark"?t:"system"}catch(e){document.documentElement.dataset.theme="system"}})()`
