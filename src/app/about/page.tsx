import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About',
  description:
    'About this project, attribution and licensing for Libre Fonts by Women.',
}

export default function AboutPage() {
  return (
    <main
      id="main"
      className="page-enter mx-auto max-w-3xl px-6 py-16 sm:py-24"
    >
      <h1 className="page-enter text-4xl tracking-tight sm:text-5xl">About</h1>

      <div className="mt-10 space-y-10 border-t border-rule pt-8 leading-relaxed">
        <section aria-labelledby="about-project">
          <h2
            className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
            id="about-project"
          >
            About this project
          </h2>
          <div className="mt-4 space-y-4">
            <p>
              Libre Fonts by Women is based on{' '}
              <a
                className="link-sweep link-sweep-base"
                href="https://www.design-research.be/by-womxn/"
              >
                <em>Badass Libre Fonts by Womxn</em>
              </a>{' '}
              (2018), a collection by Loraine Furter. This re-edition brings the
              catalogue up to date as a static, accessible site where every font
              can be previewed in the browser, filtered by category, script or
              search, and traced back to its source.
            </p>
            <p className="text-muted">
              It is designed and built by{' '}
              <a
                className="link-sweep link-sweep-base text-ink"
                href="https://github.com/dsmchen"
              >
                Doris Chen
              </a>
              . The site code is open source on{' '}
              <a
                className="link-sweep link-sweep-base text-ink"
                href="https://github.com/dsmchen/libre-fonts-by-women"
              >
                GitHub
              </a>{' '}
              under the MIT License.
            </p>
          </div>
        </section>

        <section aria-labelledby="data-and-fonts">
          <h2
            className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
            id="data-and-fonts"
          >
            Data &amp; fonts
          </h2>
          <div className="mt-4 space-y-4 text-muted">
            <p>
              The descriptions and designer credits are taken from the original
              catalogue. The font files remain the work of their respective
              designers and foundries and keep their original licenses; the
              links on each font page lead to the source. The catalogue&apos;s
              text and design are not covered by the fonts&apos; licenses.
            </p>
            <p>
              The catalogue data and the fonts are imported from the original
              site and the public{' '}
              <a
                className="link-sweep link-sweep-base text-ink"
                href="https://gitlab.com/lfurter/by-womxn"
              >
                GitLab repository
              </a>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="licensing">
          <h2
            className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
            id="licensing"
          >
            Licensing
          </h2>
          <p className="mt-4 text-muted">
            The copyright notices and the full{' '}
            <a className="link-sweep link-sweep-base" href="/fonts/OFL.txt">
              SIL Open Font License 1.1
            </a>{' '}
            text ship with the fonts. NotCourierSans is licensed under the GPL
            v2 with a font exception; its notice and the{' '}
            <a
              className="link-sweep link-sweep-base"
              href="/fonts/NotCourierSans-GPL-2.0.txt"
            >
              GPL v2 text
            </a>{' '}
            ship alongside them.
          </p>
        </section>
      </div>
    </main>
  )
}
