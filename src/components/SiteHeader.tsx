import Link from 'next/link'
import { ThemeSwitcher } from './ThemeSwitcher'

export function SiteHeader() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-5">
        <Link href="/" className="group">
          <span className="block text-lg leading-none tracking-tight group-hover:text-accent">
            Libre Fonts by Women
          </span>
          <span className="mt-1.5 block text-[0.65rem] uppercase tracking-[0.22em] text-muted">
            A catalogue of libre fonts
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <nav
            aria-label="Main"
            className="flex gap-6 text-xs uppercase tracking-[0.18em]"
          >
            <Link className="hover:text-accent" href="/">
              Fonts
            </Link>
            <Link className="hover:text-accent" href="/credits/">
              Credits
            </Link>
          </nav>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  )
}
