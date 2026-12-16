import { expect, test } from 'vitest'
import { hostLabel, linkLabel, truncate } from '../src/lib/font-links.ts'

test('hostLabel maps known hosts to readable names', () => {
  expect(hostLabel('https://fonts.google.com/specimen/Bitter')).toBe(
    'Google Fonts',
  )
  expect(hostLabel('https://www.velvetyne.fr/fonts/')).toBe('Velvetyne')
  expect(hostLabel('https://github.com/user/repo')).toBe('GitHub')
})

test('hostLabel strips www and falls back to the hostname', () => {
  expect(hostLabel('https://www.example.org/fonts/x')).toBe('example.org')
})

test('hostLabel falls back to Link for invalid URLs', () => {
  expect(hostLabel('not a url')).toBe('Link')
})

test('linkLabel returns the host label when it is unique', () => {
  const links = [
    { kind: 'download' as const, url: 'https://www.velvetyne.fr/a' },
    { kind: 'info' as const, url: 'https://github.com/user/repo' },
  ]

  expect(linkLabel(links[0], links)).toBe('Velvetyne')
  expect(linkLabel(links[1], links)).toBe('GitHub')
})

test('linkLabel disambiguates duplicate hosts by link kind', () => {
  const download = {
    kind: 'download' as const,
    url: 'https://fonts.google.com/a',
  }
  const info = { kind: 'info' as const, url: 'https://fonts.google.com/b' }
  const links = [download, info]

  expect(linkLabel(download, links)).toBe('Download from Google Fonts')
  expect(linkLabel(info, links)).toBe('More on Google Fonts')
})

test('linkLabel does not treat the same URL as a duplicate', () => {
  const link = { kind: 'download' as const, url: 'https://fonts.google.com/a' }

  expect(linkLabel(link, [link, { ...link }])).toBe('Google Fonts')
})

test('truncate leaves short text unchanged', () => {
  expect(truncate('Bitter', 158)).toBe('Bitter')
  expect(truncate('exactly ten', 11)).toBe('exactly ten')
})

test('truncate cuts at a word boundary and appends an ellipsis', () => {
  expect(truncate('The quick brown fox', 10)).toBe('The quick…')
})

test('truncate strips trailing punctuation before the ellipsis', () => {
  expect(truncate('Hello, world.', 8)).toBe('Hello…')
})

test('truncate hard-cuts text without spaces', () => {
  expect(truncate('abcdefghij', 5)).toBe('abcde…')
})
