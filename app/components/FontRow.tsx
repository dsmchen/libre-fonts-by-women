'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { FontIndexEntry } from './font-index'

export function FontRow({
  font,
  index,
}: {
  font: FontIndexEntry
  index: number
}) {
  const rowRef = useRef<HTMLLIElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = rowRef.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      // oxlint-disable-next-line react/set-state-in-effect -- no observer support: show specimen immediately
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          // oxlint-disable-next-line react/set-state-in-effect -- lazy-load specimen when visible
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const specimen = visible ? font.specimenFamily : undefined

  return (
    <li ref={rowRef} className="group">
      <Link
        className="grid gap-x-6 gap-y-2 py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]"
        href={`/fonts/${font.id}/`}
      >
        <span className="text-xs tabular-nums text-muted sm:pt-2">
          {String(index + 1).padStart(3, '0')}
        </span>

        <span className="min-w-0">
          <span
            className="block text-3xl leading-[1.05] tracking-tight transition-colors group-hover:text-accent sm:text-4xl"
            style={specimen ? { fontFamily: `'${specimen}'` } : undefined}
          >
            {font.name}
          </span>
          <span className="mt-2 block text-sm text-muted">
            {font.designers.join(', ')}
          </span>
          <span className="mt-2 line-clamp-2 block max-w-2xl text-sm leading-relaxed text-muted">
            {font.description}
          </span>
        </span>

        <span className="flex flex-wrap items-start gap-2 sm:justify-end sm:pt-2">
          <Tag>{font.category}</Tag>
          {font.project ? <Tag>{font.project}</Tag> : null}
          {font.scripts
            .filter((item) => item !== 'Latin')
            .map((item) => (
              <Tag key={item}>{item}</Tag>
            ))}
        </span>
      </Link>
    </li>
  )
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="border border-rule px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-muted">
      {children}
    </span>
  )
}
