import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import fontData from '@/data/fonts.json'
import type { FontRecord } from '@/types/font'
import { BackToIndex } from '@/components/BackToIndex'
import { FontNav } from '@/components/FontNav'
import type { NavFont } from '@/components/FontNav'
import { FontSpecimen } from '@/components/FontSpecimen'
import { FontDescription } from '@/components/FontDescription'
import { RelatedFonts } from '@/components/RelatedFonts'
import { SectionHeading } from '@/components/SectionHeading'
import { linkLabel, truncate } from '@/lib/font-links'
import { OG_IMAGE } from '@/lib/og'
import { getDesignerSiblings, getFamilySiblings } from '@/lib/related-fonts'
import { faceLabel } from '@/lib/specimen'

const fonts = fontData as unknown as FontRecord[]
const fontsByName = [...fonts].sort((a, b) => a.name.localeCompare(b.name))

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

function toNavFont(font?: FontRecord): NavFont | undefined {
  if (!font) return undefined
  return {
    id: font.id,
    name: font.name,
    specimenFamily: font.specimenFamily,
  }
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
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: font.name,
      description,
      images: [OG_IMAGE],
    },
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

  const familySiblings = getFamilySiblings(font, fonts)
  const designerSiblings = getDesignerSiblings(font, fonts)
  const designerTitle =
    font.designers.length === 1
      ? `More by ${font.designers[0]}`
      : 'More by these designers'

  return (
    <main
      id="main"
      key={font.id}
      className="page-enter mx-auto max-w-5xl px-6 pb-12 pt-10 sm:pt-16"
    >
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
          <FontSpecimen
            axes={font.variableAxes}
            faces={font.faces}
            family={font.specimenFamily}
          />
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
          {font.license ? (
            <Meta label="License">
              {font.license.url ? (
                <a
                  className="link-sweep link-sweep-base"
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
        <section aria-labelledby="styles" className="py-10">
          <SectionHeading id="styles">Styles</SectionHeading>
          <ul className="mt-4 divide-y divide-rule">
            {font.faces.map((face) => {
              const showFaceLabel = font.faces.some(
                (other) =>
                  other.family !== face.family &&
                  other.weight === face.weight &&
                  other.style === face.style &&
                  (other.variant ?? 'normal') === (face.variant ?? 'normal'),
              )
              const weightLabel = face.weightRange
                ? `${face.weightRange[0]}–${face.weightRange[1]}`
                : face.variable
                  ? 'Variable'
                  : String(face.weight)
              const showFaceName =
                showFaceLabel && faceLabel(face) !== weightLabel
              return (
                <li
                  className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline"
                  key={face.file}
                >
                  <span className="text-[0.65rem] uppercase tracking-[0.14em] tabular-nums text-muted">
                    {weightLabel} {face.style === 'italic' ? 'Italic' : 'Roman'}
                    {face.variant === 'small-caps' ? (
                      <>
                        <span className="sm:hidden"> · </span>
                        <span className="sm:block">Small caps</span>
                      </>
                    ) : null}
                    {showFaceName ? (
                      <>
                        <span className="sm:hidden"> · </span>
                        <span className="sm:block">{faceLabel(face)}</span>
                      </>
                    ) : null}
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
              )
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="about" className="py-10">
        <SectionHeading id="about">About</SectionHeading>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">
          <FontDescription
            parts={font.descriptionParts}
            text={font.description}
          />
        </p>
      </section>

      <section aria-labelledby="links" className="py-10">
        <SectionHeading id="links">Links</SectionHeading>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {font.links.map((link) => (
            <li key={link.url}>
              <a className="link-sweep link-sweep-base" href={link.url}>
                {linkLabel(link, font.links)}
                <span aria-hidden="true" className="ml-1 text-muted">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <RelatedFonts
        fonts={familySiblings}
        id="family"
        title="More in this family"
      />

      <RelatedFonts
        fonts={designerSiblings}
        id="designers"
        title={designerTitle}
      />

      {previous || next ? (
        <FontNav next={toNavFont(next)} previous={toNavFont(previous)} />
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
