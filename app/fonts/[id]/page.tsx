import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import fontData from '../../../src/data/fonts.json'
import type { FontLink, FontRecord } from '../../../src/types/font'
import { BackToIndex } from '../../components/BackToIndex'
import { FontSpecimen } from '../../components/FontSpecimen'

const fonts = fontData as unknown as FontRecord[]
const fontsByName = [...fonts].sort((a, b) => a.name.localeCompare(b.name))

const HOST_LABELS: Record<string, string> = {
  'fonts.google.com': 'Google Fonts',
  'velvetyne.fr': 'Velvetyne',
  'github.com': 'GitHub',
  'gitlab.com': 'GitLab',
  'behance.net': 'Behance',
  'fontsquirrel.com': 'Font Squirrel',
  'theleagueofmoveabletype.com': 'The League of Moveable Type',
  'design-research.be': 'Design Research',
  'dropbox.com': 'Dropbox',
  'fontlibrary.org': 'Font Library',
  'esad-gv.fr': 'ÉSAD·GV',
}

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

function hostLabel(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return HOST_LABELS[host] ?? host
  } catch {
    return 'Link'
  }
}

function linkLabel(link: FontLink, links: FontLink[]) {
  const label = hostLabel(link.url)
  const duplicated = links.some(
    (item) => item.url !== link.url && hostLabel(item.url) === label,
  )

  if (!duplicated) return label
  return link.kind === 'download'
    ? `Download from ${label}`
    : `More on ${label}`
}

function truncate(text: string, max = 158) {
  if (text.length <= max) return text
  const slice = text.slice(0, max)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,;:.\s]+$/, '')}…`
}

export async function generateMetadata({
  params,
}: FontPageProps): Promise<Metadata> {
  const { id } = await params
  const font = getFont(id)
  if (!font) return {}

  const description = truncate(font.description)

  return {
    title: font.name,
    description,
    alternates: { canonical: `/fonts/${font.id}/` },
    openGraph: {
      title: font.name,
      description,
      siteName: 'Libre Fonts by Women',
      type: 'article',
      url: `/fonts/${font.id}/`,
    },
    twitter: { card: 'summary', title: font.name, description },
  }
}

export default async function FontPage({ params }: FontPageProps) {
  const { id } = await params
  const font = getFont(id)
  if (!font) notFound()

  const position = fontsByName.findIndex((item) => item.id === font.id)
  const previous = position > 0 ? fontsByName[position - 1] : undefined
  const next =
    position < fontsByName.length - 1 ? fontsByName[position + 1] : undefined

  const axisSummary = font.variableAxes
    .map((axis) => `${axis.tag} ${axis.min}–${axis.max}`)
    .join(', ')

  return (
    <main id="main" className="mx-auto max-w-5xl px-6 pb-12 pt-10 sm:pt-16">
      <BackToIndex />

      <header className="mt-6 border-b border-rule pb-8">
        <h1
          className="wrap-break-word text-[clamp(3rem,10vw,8rem)] leading-[1.05] tracking-tight"
          style={
            font.specimenFamily
              ? { fontFamily: `'${font.specimenFamily}'` }
              : undefined
          }
        >
          {font.name}
        </h1>
        <p className="mt-6 text-lg text-muted">{font.designers.join(', ')}</p>
      </header>

      <section
        aria-label="Specimen"
        className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-12"
      >
        <div>
          <FontSpecimen family={font.specimenFamily} />
          {font.assetsPending ? (
            <p className="mt-4 text-sm text-muted">
              No local font file is vendored for this family yet, so the
              specimen uses a fallback face.
            </p>
          ) : null}
        </div>

        <dl className="grid content-start gap-4 self-start text-sm sm:grid-cols-2 lg:grid-cols-1">
          <Meta label="Category">
            {font.category.charAt(0).toUpperCase() + font.category.slice(1)}
          </Meta>
          <Meta label="Scripts">{font.scripts.join(', ')}</Meta>
          {font.project ? <Meta label="Project">{font.project}</Meta> : null}
          {axisSummary ? (
            <Meta label="Variable axes">{axisSummary}</Meta>
          ) : null}
          <Meta label="Faces">
            {font.faces.length > 0 ? font.faces.length : 'None vendored'}
          </Meta>
          {font.license ? (
            <Meta label="License">
              {font.license.url ? (
                <a
                  className="underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                  href={font.license.url}
                >
                  {font.license.name}
                </a>
              ) : (
                font.license.name
              )}
            </Meta>
          ) : null}
        </dl>
      </section>

      {font.faces.length > 0 ? (
        <section
          aria-labelledby="styles"
          className="border-t border-rule py-10"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
              id="styles"
            >
              Styles
            </h2>
            <span className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
              {font.faces.length}
            </span>
          </div>
          {font.stylesNote ? (
            <p className="mt-2 max-w-2xl text-sm text-muted">
              {font.stylesNote}
            </p>
          ) : null}
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {font.faces.map((face) => (
              <li
                className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-baseline"
                key={face.file}
              >
                <span className="text-[0.65rem] uppercase tracking-[0.14em] tabular-nums text-muted">
                  {face.weight} {face.style === 'italic' ? 'Italic' : 'Roman'}
                </span>
                <span
                  className="wrap-break-word text-3xl leading-[1.1] sm:text-4xl"
                  style={{
                    fontFamily: `'${face.family}'`,
                    fontWeight: face.weight,
                    fontStyle: face.style,
                  }}
                >
                  Hamburgefonstiv
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="about" className="border-t border-rule py-10">
        <h2
          className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
          id="about"
        >
          About
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">
          {font.description}
        </p>
      </section>

      <section aria-labelledby="links" className="border-t border-rule py-10">
        <h2
          className="text-[0.7rem] uppercase tracking-[0.18em] text-muted"
          id="links"
        >
          Links
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {font.links.map((link) => (
            <li key={link.url}>
              <a
                className="underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                href={link.url}
              >
                {linkLabel(link, font.links)}
                <span aria-hidden="true" className="ml-1 text-muted">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {previous || next ? (
        <nav
          aria-label="Font navigation"
          className="grid gap-4 border-t border-rule pt-8 sm:grid-cols-2"
        >
          {previous ? (
            <NavLink direction="Previous" font={previous} />
          ) : (
            <span aria-hidden="true" />
          )}
          {next ? <NavLink align="right" direction="Next" font={next} /> : null}
        </nav>
      ) : null}
    </main>
  )
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
        {label}
      </dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

function NavLink({
  direction,
  font,
  align,
}: {
  direction: string
  font: FontRecord
  align?: 'right'
}) {
  return (
    <Link
      className={`group block border border-rule px-4 py-4 transition-colors hover:border-ink ${
        align === 'right' ? 'sm:text-right' : ''
      }`}
      href={`/fonts/${font.id}/`}
    >
      <span className="text-[0.65rem] uppercase tracking-[0.14em] text-muted">
        {direction}
      </span>
      <span
        className="mt-2 block wrap-break-word text-2xl leading-tight transition-colors group-hover:text-accent"
        style={
          font.specimenFamily
            ? { fontFamily: `'${font.specimenFamily}'` }
            : undefined
        }
      >
        {font.name}
      </span>
    </Link>
  )
}
