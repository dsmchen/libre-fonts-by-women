import Link from 'next/link'
import type { RelatedFont } from '../lib/related-fonts'

type RelatedFontsProps = {
  id: string
  title: string
  fonts: RelatedFont[]
}

export function RelatedFonts({ id, title, fonts }: RelatedFontsProps) {
  if (fonts.length === 0) return null

  return (
    <section aria-labelledby={id} className="border-t border-rule py-10">
      <h2
        className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
        id={id}
      >
        {title}
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {fonts.map((font) => (
          <li key={font.id}>
            <Link
              className="group block border border-rule px-4 py-4 transition-colors hover:border-ink"
              href={`/fonts/${font.id}/`}
            >
              <span
                className="block wrap-break-word text-2xl leading-tight transition-colors group-hover:text-accent"
                style={
                  font.specimenFamily
                    ? { fontFamily: `'${font.specimenFamily}'` }
                    : undefined
                }
              >
                {font.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
