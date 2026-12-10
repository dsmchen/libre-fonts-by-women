import type { FontLink } from '../../src/types/font'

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

export function hostLabel(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return HOST_LABELS[host] ?? host
  } catch {
    return 'Link'
  }
}

export function linkLabel(link: FontLink, links: FontLink[]) {
  const label = hostLabel(link.url)
  const duplicated = links.some(
    (item) => item.url !== link.url && hostLabel(item.url) === label,
  )

  if (!duplicated) return label
  return link.kind === 'download'
    ? `Download from ${label}`
    : `More on ${label}`
}

export function truncate(text: string, max = 158) {
  if (text.length <= max) return text
  const slice = text.slice(0, max)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,;:.\s]+$/, '')}…`
}
