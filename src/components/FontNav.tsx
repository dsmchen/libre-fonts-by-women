'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { isTypingTarget } from '@/lib/keyboard'

export type NavFont = {
  id: string
  name: string
  specimenFamily?: string
}

type FontNavProps = {
  previous?: NavFont
  next?: NavFont
}

export function FontNav({ previous, next }: FontNavProps) {
  const router = useRouter()

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        event.repeat ||
        isTypingTarget(event.target)
      ) {
        return
      }

      if (event.key === 'ArrowLeft' && previous) {
        event.preventDefault()
        router.push(`/fonts/${previous.id}/`)
      } else if (event.key === 'ArrowRight' && next) {
        event.preventDefault()
        router.push(`/fonts/${next.id}/`)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [next, previous, router])

  return (
    <nav aria-label="Font navigation" className="grid gap-4 sm:grid-cols-2">
      {previous ? (
        <NavLink direction="Previous" font={previous} key="previous" />
      ) : (
        <span aria-hidden="true" />
      )}
      {next ? (
        <NavLink align="right" direction="Next" font={next} key="next" />
      ) : null}
    </nav>
  )
}

const KEYCAP =
  'hidden h-5 min-w-5 items-center justify-center border border-rule px-1 text-xs leading-none tracking-normal text-muted sm:inline-flex'

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      aria-hidden="true"
      className="h-3 w-3"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      <path
        d={
          direction === 'left'
            ? 'M19 12H5m6-6-6 6 6 6'
            : 'M5 12h14m-6-6 6 6-6 6'
        }
      />
    </svg>
  )
}

function NavLink({
  direction,
  font,
  align,
}: {
  direction: string
  font: NavFont
  align?: 'right'
}) {
  const isNext = align === 'right'

  return (
    <Link
      aria-keyshortcuts={isNext ? 'ArrowRight' : 'ArrowLeft'}
      className={`group block border border-rule px-4 py-4 transition-colors hover:border-ink ${
        isNext ? 'sm:text-right' : ''
      }`}
      href={`/fonts/${font.id}/`}
    >
      <span
        className={`flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.14em] text-muted ${
          isNext ? 'sm:justify-end' : ''
        }`}
      >
        {isNext ? null : (
          <kbd aria-hidden="true" className={KEYCAP}>
            <ArrowIcon direction="left" />
          </kbd>
        )}
        <span>{direction}</span>
        {isNext ? (
          <kbd aria-hidden="true" className={KEYCAP}>
            <ArrowIcon direction="right" />
          </kbd>
        ) : null}
      </span>
      <span
        className="mt-2 block wrap-break-word text-2xl leading-tight transition-colors group-hover:text-accent"
        style={
          font.specimenFamily
            ? { fontFamily: `'${font.specimenFamily}'` }
            : undefined
        }
      >
        {font.name}
      </span>
    </Link>
  )
}
