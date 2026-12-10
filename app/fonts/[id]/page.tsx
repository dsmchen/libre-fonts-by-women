import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import fontData from '../../../src/data/fonts.json'
import type { FontRecord } from '../../../src/types/font'

const fonts = fontData as unknown as FontRecord[]

export const dynamicParams = false

export function generateStaticParams() {
  return fonts.map((font) => ({ id: font.id }))
}

type FontPageProps = {
  params: Promise<{ id: string }>
}

function getFont(id: string) {
  return fonts.find((font) => font.id === id)
}

export async function generateMetadata({
  params,
}: FontPageProps): Promise<Metadata> {
  const { id } = await params
  const font = getFont(id)
  if (!font) return {}

  return {
    title: font.name,
    description: font.description.slice(0, 160),
    alternates: { canonical: `/fonts/${font.id}/` },
  }
}

export default async function FontPage({ params }: FontPageProps) {
  const { id } = await params
  const font = getFont(id)
  if (!font) notFound()

  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
      <Link
        className="text-sm text-muted underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
        href="/"
      >
        ← All fonts
      </Link>

      <header className="mt-8 border-b border-rule pb-8">
        <h1
          className="text-5xl leading-none tracking-tight"
          style={
            font.specimenFamily
              ? { fontFamily: `'${font.specimenFamily}'` }
              : undefined
          }
        >
          {font.name}
        </h1>
        <p className="mt-4 text-muted">{font.designers.join(', ')}</p>
        <p className="mt-2 text-[0.7rem] uppercase tracking-[0.18em] text-muted">
          <span className="capitalize">{font.category}</span> ·{' '}
          {font.scripts.join(', ')}
        </p>
        {font.stylesNote ? (
          <p className="mt-1 text-sm text-muted">{font.stylesNote}</p>
        ) : null}
      </header>

      <section className="py-8">
        <p className="text-lg leading-relaxed">{font.description}</p>
      </section>

      {font.faces.length > 0 ? (
        <section className="border-t border-rule py-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
            Styles
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {font.faces.map((face) => (
              <li
                key={face.file}
                className="border border-rule px-4 py-3 text-xl"
                style={{
                  fontFamily: `'${face.family}'`,
                  fontWeight: face.weight,
                  fontStyle: face.style,
                }}
              >
                Aa
                <span className="ml-3 align-middle text-xs tracking-normal text-muted">
                  {face.weight} {face.style}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {font.links.length > 0 ? (
        <section className="border-t border-rule py-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
            Links
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {font.links.map((link) => (
              <li key={link.url}>
                <a
                  className="underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                  href={link.url}
                >
                  {link.kind === 'download'
                    ? 'Download / source'
                    : 'More information'}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {font.license ? (
        <section className="border-t border-rule py-8 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
            License
          </h2>
          <p className="mt-4">{font.license.name}</p>
        </section>
      ) : null}

      {font.assetsPending ? (
        <p className="border-t border-rule py-8 text-sm text-muted">
          This family is loaded from an external source; no local font file is
          vendored yet.
        </p>
      ) : null}
    </main>
  )
}
