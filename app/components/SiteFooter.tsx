import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-10 text-sm text-muted">
        <p>
          Libre Fonts by Women is based on{' '}
          <a
            className="text-ink underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
            href="https://www.design-research.be/by-womxn/"
          >
            <em>Badass Libre Fonts by Womxn</em>
          </a>{' '}
          (2018), a collection by Loraine Furter.
        </p>
        <p>Fonts keep their original licenses.</p>
      </div>
    </footer>
  )
}
