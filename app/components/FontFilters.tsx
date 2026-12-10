'use client'

import { CATEGORIES, SORTS } from './font-index'
import type { SortKey } from './font-index'

const PILL =
  'border border-rule px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper'

const SELECT =
  'min-w-[9rem] shrink-0 border border-rule bg-paper px-2 py-1.5 text-[0.65rem] uppercase tracking-[0.14em]'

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
  return (
    <div className="sticky top-0 z-10 -mx-6 border-b border-rule bg-paper px-6 py-4">
      <div className="flex flex-col gap-4">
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
              className="w-full min-w-0 bg-transparent text-sm placeholder:text-muted focus:outline-none min-[400px]:text-base sm:text-lg"
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search name, designer or description…"
              type="search"
              value={query}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <label>
              <span className="sr-only">Filter by script</span>
              <select
                className={SELECT}
                onChange={(event) => onScriptChange(event.target.value)}
                value={script}
              >
                <option value="">All scripts</option>
                {scriptOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Sort fonts</span>
              <select
                className={SELECT}
                onChange={(event) =>
                  onSortChange(event.target.value as SortKey)
                }
                value={sort}
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          <span
            aria-live="polite"
            className="ml-auto text-[0.65rem] uppercase tracking-[0.14em] text-muted"
          >
            {count} of {total}
          </span>
        </div>
      </div>
    </div>
  )
}
