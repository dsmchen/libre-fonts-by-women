export type FontFaceStyle = 'normal' | 'italic'

export type FontFaceVariant = 'normal' | 'small-caps'

export type FontLinkKind = 'download' | 'info'

export type FontCategory =
  'serif' | 'sans' | 'display' | 'script' | 'slab' | 'mono'

export type FontAxis = {
  /** OpenType axis tag, e.g. "wght". */
  tag: string
  min: number
  max: number
  /** Default value declared by the font. */
  default: number
}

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
  /** Human-readable face label, e.g. "Fond"; falls back to `family`. */
  label?: string
  /** Path relative to /fonts, including any subdirectory. */
  file: string
  weight: number
  /** Min/max weight for variable faces, emitted as a CSS font-weight range. */
  weightRange?: [number, number]
  style: FontFaceStyle
  /** Orthogonal face variant, e.g. a dedicated small-caps cut. */
  variant?: FontFaceVariant
  /** True when the vendored file exposes live variation axes. */
  variable?: boolean
}

export type DescriptionPart = {
  /** Verbatim slice of the description. */
  text: string
  /** BCP 47 language tag for this slice, e.g. "fr". */
  lang?: string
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
  category: FontCategory
  /** Writing systems supported by the family, e.g. ["Latin", "Devanagari"]. */
  scripts: string[]
  /** Groups records that belong to one family, e.g. the six Degheest entries. */
  familyGroup: string
  /** Verbatim description from the source, whitespace-normalised. */
  description: string
  /** Description split by language so mixed-language text can be marked up. */
  descriptionParts?: DescriptionPart[]
  /** Font family used to render the specimen. */
  specimenFamily?: string
  links: FontLink[]
  faces: FontFace[]
  variableAxes: FontAxis[]
  license: FontLicense | null
  status: 'published' | 'placeholder'
  /** True when the font file could not be sourced locally yet. */
  assetsPending?: boolean
  /** Canonical page for the entry. */
  sourceUrl: string
}
