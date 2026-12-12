import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Credits',
  description: 'Attribution and licensing for Libre Fonts by Women.',
}

export default function AboutPage() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <h1 className="text-4xl tracking-tight sm:text-5xl">Credits</h1>

      <div className="mt-10 space-y-6 border-t border-rule pt-8 leading-relaxed">
        <p>
          Libre Fonts by Women is based on{' '}
          <a
            className="underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
            href="https://www.design-research.be/by-womxn/"
          >
            <em>Badass Libre Fonts by Womxn</em>
          </a>{' '}
          (2018), a collection by Loraine Furter.
        </p>
        <p className="text-muted">
          The descriptions and designer credits are taken from that catalogue.
          The font files remain the work of their respective designers and
          foundries and keep their original licenses; the links on each font
          page lead to the source. The catalogue&apos;s text and design are not
          covered by the fonts&apos; licenses.
        </p>
        <p className="text-muted">
          The catalogue data and the fonts are imported from the original site
          and the public{' '}
          <a
            className="underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
            href="https://gitlab.com/lfurter/by-womxn"
          >
            GitLab repository
          </a>
          .
        </p>
      </div>
    </main>
  )
}
