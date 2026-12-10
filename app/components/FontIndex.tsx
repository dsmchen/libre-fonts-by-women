'use client'

import { useEffect, useMemo, useState } from 'react'
import { FontFilters } from './FontFilters'
import { FontRow } from './FontRow'
import {
  SORTS,
  compareFonts,
  getScriptOptions,
  searchText,
} from '../lib/font-index'
import type { FontIndexEntry, SortKey } from '../lib/font-index'

export function FontIndex({ fonts }: { fonts: FontIndexEntry[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [script, setScript] = useState('')
  const [sort, setSort] = useState<SortKey>('name')
  const [ready, setReady] = useState(false)

  const scriptOptions = useMemo(() => getScriptOptions(fonts), [fonts])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    // oxlint-disable-next-line react/set-state-in-effect -- hydrate filters from the URL after mount
    setQuery(params.get('q') ?? '')
    setCategory(params.get('category') ?? '')
    setScript(params.get('script') ?? '')
    const sortParam = params.get('sort')
    if (sortParam && sortParam in SORTS) setSort(sortParam as SortKey)
    setReady(true)
  }, [])

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search)
      setQuery(params.get('q') ?? '')
      setCategory(params.get('category') ?? '')
      setScript(params.get('script') ?? '')
      const sortParam = params.get('sort')
      setSort(sortParam && sortParam in SORTS ? (sortParam as SortKey) : 'name')
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!ready) return
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (category) params.set('category', category)
    if (script) params.set('script', script)
    if (sort !== 'name') params.set('sort', sort)
    const search = params.toString()
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${search ? `?${search}` : ''}`,
    )
  }, [ready, query, category, script, sort])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return fonts
      .filter((font) => {
        if (category && font.category !== category) return false
        if (script && !font.scripts.includes(script)) return false
        if (!needle) return true
        return searchText(font).includes(needle)
      })
      .sort((a, b) => compareFonts(a, b, sort))
  }, [fonts, query, category, script, sort])

  function clearFilters() {
    setQuery('')
    setCategory('')
    setScript('')
    setSort('name')
  }

  return (
    <div>
      <FontFilters
        category={category}
        count={filtered.length}
        onCategoryChange={setCategory}
        onQueryChange={setQuery}
        onScriptChange={setScript}
        onSortChange={setSort}
        query={query}
        script={script}
        scriptOptions={scriptOptions}
        sort={sort}
        total={fonts.length}
      />

      {filtered.length > 0 ? (
        <ol className="divide-y divide-rule">
          {filtered.map((font, index) => (
            <FontRow font={font} index={index} key={font.id} />
          ))}
        </ol>
      ) : (
        <div className="border-b border-rule py-20 text-center">
          <p className="text-muted">
            No fonts match
            {query.trim() ? ` “${query.trim()}”` : ' these filters'}.
          </p>
          <button
            className="mt-4 border border-rule px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.14em] hover:border-ink hover:text-accent"
            onClick={clearFilters}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
