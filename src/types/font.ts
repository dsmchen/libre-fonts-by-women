export type FontFaceStyle = 'normal' | 'italic'

export type FontLinkKind = 'download' | 'info'

export type FontLicense = {
  /** SPDX identifier when known, e.g. "OFL-1.1". */
  id: string
  name: string
  url?: string
}

export type FontLink = {
  kind: FontLinkKind
  url: string
}

export type FontFace = {
  /** CSS font-family declared by the original stylesheet. */
  family: string
  /** Path relative to /fonts, including any subdirectory. */
  file: string
  weight: number
  style: FontFaceStyle
}

export type FontRecord = {
  /** Stable kebab-case identifier derived from the source slug. */
  id: string
  /** Slug used by the original site's CSS and HTML. */
  sourceSlug: string
  name: string
  /** Shared project for split entries such as Degheest. */
  project?: string
  designers: string[]
  /** Verbatim description from the source, whitespace-normalised. */
  description: string
  /** Style/weight note shown separately by the original site. */
  stylesNote?: string
  /** Font family used to render the specimen. */
  specimenFamily?: string
  links: FontLink[]
  faces: FontFace[]
  license: FontLicense | null
  status: 'published' | 'placeholder'
  /** True when the font file could not be sourced locally yet. */
  assetsPending?: boolean
  /** Canonical page for the entry. */
  sourceUrl: string
}
