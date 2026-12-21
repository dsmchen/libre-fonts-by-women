import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Page not found',
}

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-24 sm:py-32">
      <h1 className="page-enter text-4xl tracking-tight sm:text-5xl">
        This page isn’t in the catalogue.
      </h1>
      <p className="page-enter page-enter-late mt-6 max-w-xl leading-relaxed text-muted">
        The address may be mistyped, or the font may have moved. The{' '}
        <Link className="link-sweep link-sweep-base text-ink" href="/">
          full index
        </Link>{' '}
        lists every entry.
      </p>
    </main>
  )
}
