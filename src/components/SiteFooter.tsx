import Link from 'next/link'
import { ExternalArrow } from './ExternalArrow'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-10 text-sm text-muted">
        <p>
          Libre Fonts by Women is based on{' '}
          <a
            className="link-sweep link-sweep-base text-ink"
            href="https://www.design-research.be/by-womxn/"
          >
            <em>Badass Libre Fonts by Womxn</em>
          </a>{' '}
          (2018), a collection by Loraine Furter.
        </p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Fonts keep their original licenses.</span>
          <Link className="link-sweep" href="/about/">
            About
          </Link>
          <a
            className="link-sweep"
            href="https://github.com/dsmchen/libre-fonts-by-women"
          >
            Source on GitHub
            <ExternalArrow />
          </a>
        </p>
      </div>
    </footer>
  )
}
