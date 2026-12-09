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
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link
        className="text-sm text-stone-500 underline-offset-4 hover:underline"
        href="/"
      >
        ← All fonts
      </Link>

      <header className="mt-8 border-b border-stone-200 pb-8">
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
        <p className="mt-4 text-stone-600">{font.designers.join(', ')}</p>
        {font.stylesNote ? (
          <p className="mt-1 text-sm text-stone-500">{font.stylesNote}</p>
        ) : null}
      </header>

      <section className="py-8">
        <p className="text-lg leading-relaxed">{font.description}</p>
      </section>

      {font.faces.length > 0 ? (
        <section className="border-t border-stone-200 py-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500">
            Styles
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {font.faces.map((face) => (
              <li
                key={face.file}
                className="rounded border border-stone-200 px-4 py-3 text-xl"
                style={{
                  fontFamily: `'${face.family}'`,
                  fontWeight: face.weight,
                  fontStyle: face.style,
                }}
              >
                Aa
                <span className="ml-3 align-middle text-xs tracking-normal text-stone-500">
                  {face.weight} {face.style}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {font.links.length > 0 ? (
        <section className="border-t border-stone-200 py-8">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500">
            Links
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {font.links.map((link) => (
              <li key={link.url}>
                <a className="underline underline-offset-4" href={link.url}>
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
        <section className="border-t border-stone-200 py-8 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500">
            License
          </h2>
          <p className="mt-4">{font.license.name}</p>
        </section>
      ) : null}

      {font.assetsPending ? (
        <p className="border-t border-stone-200 py-8 text-sm text-stone-500">
          This family is loaded from an external source; no local font file is
          vendored yet.
        </p>
      ) : null}
    </main>
  )
}
