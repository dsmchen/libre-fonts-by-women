/**
 * Pure parsing and matching helpers shared by the font importer and its tests.
 */

export function idFromSlug(slug, idOverrides = {}) {
  if (Object.hasOwn(idOverrides, slug)) return idOverrides[slug]
  return slug
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function normaliseFamily(family) {
  return family
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const STYLE_SUFFIXES = [
  'regular',
  'italic',
  'oblique',
  'bold',
  'black',
  'thin',
  'light',
  'medium',
  'semibold',
  'extrabold',
  'ultralight',
  'extralight',
  'heavy',
  'book',
  'roman',
  'outline',
  'condensed',
  'expanded',
  'normal',
]

export function familyStem(family) {
  let stem = normaliseFamily(family)
  let changed = true
  while (changed) {
    changed = false
    for (const suffix of STYLE_SUFFIXES) {
      if (stem.length > suffix.length && stem.endsWith(suffix)) {
        stem = stem.slice(0, -suffix.length)
        changed = true
      }
    }
  }
  return stem
}

export function inferWeight(...values) {
  const raw = values.join(' ')
  const haystack = raw.toLowerCase()
  // Split camel-case tokens so "alternatesSBdIt" reads as semibold while
  // "alternatesBdIt" (bold italic) does not match the "sbd" abbreviation.
  const tokens = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
  if (/black|blk|heavy/.test(haystack)) return 900
  if (/extrabold|xbdo?|xbd/.test(haystack)) return 800
  if (/semibold|sbdl/.test(haystack) || /sbd(?![a-z])/.test(tokens)) return 600
  if (/bold|bdit|bd\b/.test(haystack)) return 700
  if (/medium|mdit/.test(haystack)) return 500
  if (/extralight|ultralight|ultlt|ultra|xlt|xl/.test(haystack)) return 200
  if (/light|lt\b|ltit/.test(haystack)) return 300
  if (/thin/.test(haystack)) return 100
  return 400
}

export function inferStyle(...values) {
  return /italic|oblique|it\b|it$/.test(values.join(' ').toLowerCase())
    ? 'italic'
    : 'normal'
}

const SMALL_CAPS_PATTERN =
  /(?:^|[_\-\s])sc(?:$|[_\-\s]|(?:regular|italic|bold|black|heavy|medium|semibold|light|thin|book|roman))|sc[_\-\s](?:regular|italic|bold|black|heavy|medium|semibold|light|thin|book|roman)|small.?caps?|smcp/

export function inferVariant(...values) {
  return SMALL_CAPS_PATTERN.test(values.join(' ').toLowerCase())
    ? 'small-caps'
    : undefined
}

export function stripNameDecorations(name) {
  return name
    .replace(/\s*[,;]\s*$/, '')
    .replace(/\s*\.\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function splitDesigners(value) {
  const parts = []
  let current = ''
  let depth = 0
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index]
    if (char === '(') depth += 1
    if (char === ')') depth = Math.max(0, depth - 1)
    const rest = value.slice(index)
    const separator =
      depth === 0
        ? [/^,\s*/, /^\s+and\s+/i, /^\s+y\s+/i, /^\s+et\s+/i, /^\s+&\s+/i].find(
            (pattern) => pattern.test(rest),
          )
        : undefined
    if (separator) {
      parts.push(current)
      current = ''
      index += rest.match(separator)[0].length - 1
      continue
    }
    current += char
  }
  parts.push(current)
  return parts
    .map((part) => part.replace(/^(and|y|et|&)\s+/i, '').trim())
    .filter(Boolean)
}

export function parseCredits(description) {
  if (/^Degheest/.test(description)) {
    const name = description.match(/^Degheest\s*👻?\s*(.+?)\s+is part of/)?.[1]
    const creators = description.match(/\bby\s+(.+?),\s+a sort of/)?.[1]
    return {
      name: stripNameDecorations(name ?? 'Degheest'),
      designers: creators ? splitDesigners(creators) : [],
    }
  }

  const markers = [
    {
      pattern: /dessin[ée]\.?e?\s+par\s+/i,
      stop: /,\s*(?:est|combine|contient|se compose|utilise|s['’]inspire)\b|\s+dans\s+le\s+contexte/i,
    },
    { pattern: /,\s*por\s+/i, stop: /,\s*es\b/i },
    {
      pattern: /\s+by\s+/i,
      stop: /\s+(?:is|was|uses|finds|combines|targets|can|draws|takes|features|brings|inspired|remains|has|comes|serves|works|celebrates|offers|explores|reinterprets|revives|Latin\s+and)\b/i,
    },
  ]

  let name = description
  let creatorStart = -1
  let stopPattern = null
  for (const marker of markers) {
    const match = marker.pattern.exec(description)
    if (match && (!stopPattern || match.index < creatorStart - 1)) {
      creatorStart = match.index + match[0].length
      stopPattern = marker.stop
      name = description.slice(0, match.index)
    }
  }

  if (creatorStart === -1) {
    return { name: stripNameDecorations(name), designers: [] }
  }

  const tail = description.slice(creatorStart)
  const stop = stopPattern?.exec(tail)
  const creators = (stop ? tail.slice(0, stop.index) : tail).replace(
    /[.\s]+$/,
    '',
  )

  return {
    name: stripNameDecorations(name),
    designers: splitDesigners(creators),
  }
}
