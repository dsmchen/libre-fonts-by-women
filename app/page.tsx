import Link from 'next/link'
import fontData from '../src/data/fonts.json'
import type { FontRecord } from '../src/types/font'

const fonts = fontData as unknown as FontRecord[]
const familyCount = new Set(fonts.map((font) => font.familyGroup)).size

export default function HomePage() {
  return (
    <main id="main" className="mx-auto max-w-5xl px-6">
      <section className="border-b border-rule py-16 sm:py-24">
        <h1 className="max-w-3xl text-4xl leading-[1.05] tracking-tight sm:text-6xl">
          Libre Fonts by Women
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
          {fonts.length} entries across {familyCount} families, with links to
          each source.
        </p>
      </section>

      <section aria-labelledby="all-fonts" className="py-10">
        <div className="flex items-baseline justify-between border-b border-rule pb-3">
          <h2
            id="all-fonts"
            className="text-xs uppercase tracking-[0.18em] text-muted"
          >
            All fonts
          </h2>
          <span className="text-xs tabular-nums text-muted">
            {fonts.length}
          </span>
        </div>

        <ol className="divide-y divide-rule">
          {fonts.map((font, index) => (
            <li key={font.id}>
              <Link
                className="group flex items-baseline gap-5 py-4 sm:gap-8"
                href={`/fonts/${font.id}/`}
              >
                <span className="w-8 shrink-0 text-xs tabular-nums text-muted">
                  {String(index + 1).padStart(3, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg leading-snug tracking-tight group-hover:text-accent sm:text-xl">
                    {font.name}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {font.designers.join(', ')}
                  </span>
                </span>
                <span className="hidden text-[0.65rem] uppercase tracking-[0.18em] text-muted sm:block">
                  {font.category}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
