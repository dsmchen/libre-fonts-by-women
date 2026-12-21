import fontData from '@/data/fonts.json'
import type { FontRecord } from '@/types/font'
import { FontIndex } from '@/components/FontIndex'
import type { FontIndexEntry } from '@/lib/font-index'

const fonts = fontData as unknown as FontRecord[]
const familyCount = new Set(fonts.map((font) => font.familyGroup)).size

const entries: FontIndexEntry[] = fonts.map((font) => ({
  id: font.id,
  name: font.name,
  designers: font.designers,
  description: font.description,
  descriptionParts: font.descriptionParts,
  category: font.category,
  scripts: font.scripts,
  project: font.project,
  specimenFamily: font.specimenFamily,
}))

export default function HomePage() {
  return (
    <main id="main" className="mx-auto max-w-5xl px-6">
      <section className="page-enter py-16 sm:py-24">
        <h1 className="max-w-3xl text-4xl leading-[1.05] tracking-tight sm:text-6xl">
          Libre fonts by women designers.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
          {fonts.length} entries across {familyCount} families, with links to
          each source.
        </p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Libre Fonts by Women is based on{' '}
          <a
            className="link-sweep link-sweep-base text-ink"
            href="https://www.design-research.be/by-womxn/"
          >
            <em>Badass Libre Fonts by Womxn</em>
          </a>{' '}
          (2018), a collection by Loraine Furter.
        </p>
      </section>

      <section aria-labelledby="all-fonts" className="pb-10">
        <h2 className="sr-only" id="all-fonts">
          All fonts
        </h2>
        <FontIndex fonts={entries} />
      </section>
    </main>
  )
}
