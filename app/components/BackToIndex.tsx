'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { MouseEvent } from 'react'
import { INDEX_URL_KEY } from '../lib/font-index'

function isIndexReferrer() {
  try {
    const referrer = new URL(document.referrer)
    return (
      referrer.origin === window.location.origin && referrer.pathname === '/'
    )
  } catch {
    return false
  }
}

export function BackToIndex() {
  const router = useRouter()

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    if (isIndexReferrer()) {
      event.preventDefault()
      window.history.back()
      return
    }

    let indexUrl: string | null = null
    try {
      indexUrl = sessionStorage.getItem(INDEX_URL_KEY)
    } catch {
      return
    }

    if (indexUrl?.startsWith('/')) {
      event.preventDefault()
      router.push(indexUrl)
    }
  }

  return (
    <Link
      className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
      href="/"
      onClick={handleClick}
    >
      <span aria-hidden="true">←</span>
      All fonts
    </Link>
  )
}
