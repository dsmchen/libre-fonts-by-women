'use client'

import { useEffect, useRef, useState } from 'react'
import { Dropdown } from './Dropdown'
import { CATEGORIES, SORTS } from '@/lib/font-index'
import type { SortKey } from '@/lib/font-index'
import { isTypingTarget } from '@/lib/keyboard'

const PILL =
  'shrink-0 border border-rule bg-paper px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper'

const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = (
  Object.keys(SORTS) as SortKey[]
).map((value) => ({ value, label: SORTS[value] }))

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-3 w-3 shrink-0 transition-transform${open ? ' rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

type FontFiltersProps = {
  query: string
  category: string
  script: string
  sort: SortKey
  scriptOptions: string[]
  count: number
  total: number
  onQueryChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onScriptChange: (value: string) => void
  onSortChange: (value: SortKey) => void
}

export function FontFilters({
  query,
  category,
  script,
  sort,
  scriptOptions,
  count,
  total,
  onQueryChange,
  onCategoryChange,
  onScriptChange,
  onSortChange,
}: FontFiltersProps) {
  const searchRef = useRef<HTMLInputElement>(null)
  const [isMac, setIsMac] = useState<boolean | null>(null)

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- detect platform after mount
    setIsMac(/mac/i.test(navigator.platform))
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.repeat) return

      if (
        event.key.toLowerCase() === 'k' &&
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey
      ) {
        event.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }

      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTypingTarget(event.target)
      ) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="relative z-10 -mx-6 border-b border-rule bg-paper px-6 py-3 md:sticky md:top-0 md:py-4">
      <div className="flex flex-col gap-3 md:gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <label className="flex min-w-0 flex-1 items-center gap-2 border border-rule bg-paper px-3 py-2 transition-colors focus-within:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
            <span className="sr-only">Search fonts</span>
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-muted"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              aria-keyshortcuts="Meta+K Control+K Escape"
              className="min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none min-[400px]:text-base lg:text-lg"
              onChange={(event) => onQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Escape') return
                event.preventDefault()
                if (query) {
                  onQueryChange('')
                } else {
                  event.currentTarget.blur()
                }
              }}
              placeholder="Search name, designer or description…"
              ref={searchRef}
              type="search"
              value={query}
            />
            {isMac === null ? null : (
              <kbd
                aria-hidden="true"
                className="hidden shrink-0 border border-rule px-1.5 py-0.5 text-[0.6rem] uppercase tracking-[0.14em] text-muted sm:inline-block"
              >
                {isMac ? '⌘K' : 'Ctrl K'}
              </kbd>
            )}
          </label>

          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1 sm:flex-none">
              <Dropdown
                ariaLabel={`Filter by script: ${script || 'All scripts'}`}
                onChange={onScriptChange}
                options={[
                  { value: '', label: 'All scripts' },
                  ...scriptOptions.map((item) => ({
                    value: item,
                    label: item,
                  })),
                ]}
                trigger={(open) => (
                  <>
                    {script || 'All scripts'}
                    <ChevronIcon open={open} />
                  </>
                )}
                triggerClassName="w-full min-w-0 justify-between sm:w-auto sm:min-w-36"
                value={script}
              />
            </div>

            <div className="min-w-0 flex-1 sm:flex-none">
              <Dropdown
                ariaLabel={`Sort fonts: ${SORTS[sort]}`}
                onChange={onSortChange}
                options={SORT_OPTIONS}
                trigger={(open) => (
                  <>
                    {SORTS[sort]}
                    <ChevronIcon open={open} />
                  </>
                )}
                triggerClassName="w-full min-w-0 justify-between sm:w-auto sm:min-w-36"
                value={sort}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="filter-pills flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 pr-6 md:flex-wrap md:overflow-visible md:py-0 md:pr-0">
            <button
              aria-pressed={category === ''}
              className={PILL}
              onClick={() => onCategoryChange('')}
              type="button"
            >
              All
            </button>
            {CATEGORIES.map((item) => (
              <button
                aria-pressed={category === item}
                className={PILL}
                key={item}
                onClick={() => onCategoryChange(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
          <span
            aria-live="polite"
            className="shrink-0 text-[0.65rem] uppercase tracking-[0.14em] text-muted"
          >
            {count} of {total}
          </span>
        </div>
      </div>
    </div>
  )
}
