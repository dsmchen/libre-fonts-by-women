// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { FontIndex } from '@/components/FontIndex'
import type { FontIndexEntry } from '@/lib/font-index'

const fonts: FontIndexEntry[] = [
  {
    id: 'acrata',
    name: 'Ácrata',
    designers: ['Aspacia Kusulas'],
    description: 'Typographie dessinée au Mexique.',
    category: 'serif',
    scripts: ['Latin'],
    project: 'Torneo',
    specimenFamily: 'acrata',
  },
  {
    id: 'bitter',
    name: 'Bitter',
    designers: ['Sol Matas'],
    description: 'A slab serif for text.',
    category: 'slab',
    scripts: ['Latin'],
    specimenFamily: 'bitter',
  },
  {
    id: 'hind',
    name: 'Hind',
    designers: ['Indian Type Foundry'],
    description: 'A Devanagari sans.',
    category: 'sans',
    scripts: ['Latin', 'Devanagari'],
    specimenFamily: 'hind',
  },
  {
    id: 'nadia',
    name: 'Nadia',
    designers: ['Ana'],
    description: 'An Arabic display face.',
    category: 'display',
    scripts: ['Latin', 'Arabic'],
    specimenFamily: 'nadia',
  },
]

function setUrl(url: string) {
  window.history.replaceState(null, '', url)
}

function rowHrefs() {
  return screen.queryAllByRole('link').map((link) => link.getAttribute('href'))
}

function searchbox() {
  return screen.getByRole('searchbox') as HTMLInputElement
}

function scriptButton() {
  return screen.getByRole('button', { name: /^Filter by script:/ })
}

function sortButton() {
  return screen.getByRole('button', { name: /^Sort fonts:/ })
}

function scriptValue() {
  return scriptButton().textContent?.trim()
}

function sortValue() {
  return sortButton().textContent?.trim()
}

function chooseOption(button: HTMLElement, name: string) {
  fireEvent.click(button)
  fireEvent.click(screen.getByRole('menuitemradio', { name }))
}

function chooseScript(name: string) {
  chooseOption(scriptButton(), name)
}

function chooseSort(name: string) {
  chooseOption(sortButton(), name)
}

beforeEach(() => {
  setUrl('/')
  sessionStorage.clear()
})

afterEach(() => {
  cleanup()
  setUrl('/')
  sessionStorage.clear()
})

test('hydrates filters from the URL and shows matching fonts', () => {
  setUrl('/?q=dessinee&category=serif&script=Latin&sort=designer')
  render(<FontIndex fonts={fonts} />)

  expect(searchbox().value).toBe('dessinee')
  expect(
    screen.getByRole('button', { name: 'serif' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(
    screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed'),
  ).toBe('false')
  expect(scriptValue()).toBe('Latin')
  expect(sortValue()).toBe('Designer')
  expect(rowHrefs()).toEqual(['/fonts/acrata/'])
  expect(screen.getByText('1 of 4')).toBeTruthy()
})

test('ignores an unknown sort value from the URL', () => {
  setUrl('/?q=arabic&sort=bogus')
  render(<FontIndex fonts={fonts} />)

  expect(searchbox().value).toBe('arabic')
  expect(sortValue()).toBe('Name A–Z')
  expect(rowHrefs()).toEqual(['/fonts/nadia/'])
  expect(window.location.search).toBe('?q=arabic')
})

test('filters by search, category and script', () => {
  render(<FontIndex fonts={fonts} />)

  expect(rowHrefs()).toEqual([
    '/fonts/acrata/',
    '/fonts/bitter/',
    '/fonts/hind/',
    '/fonts/nadia/',
  ])

  fireEvent.change(searchbox(), { target: { value: 'DESSINÉE' } })
  expect(rowHrefs()).toEqual(['/fonts/acrata/'])

  fireEvent.change(searchbox(), { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: 'serif' }))
  expect(rowHrefs()).toEqual(['/fonts/acrata/'])
  expect(
    screen.getByRole('button', { name: 'serif' }).getAttribute('aria-pressed'),
  ).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: 'All' }))
  chooseScript('Devanagari')
  expect(rowHrefs()).toEqual(['/fonts/hind/'])

  chooseScript('All scripts')
  expect(rowHrefs()).toHaveLength(4)
})

test('sorts by descending name and designer', () => {
  render(<FontIndex fonts={fonts} />)

  chooseSort('Name Z–A')
  expect(rowHrefs()).toEqual([
    '/fonts/nadia/',
    '/fonts/hind/',
    '/fonts/bitter/',
    '/fonts/acrata/',
  ])

  chooseSort('Designer')
  expect(rowHrefs()).toEqual([
    '/fonts/nadia/',
    '/fonts/acrata/',
    '/fonts/hind/',
    '/fonts/bitter/',
  ])
})

test('writes non-default filters to the URL', () => {
  render(<FontIndex fonts={fonts} />)

  fireEvent.change(searchbox(), { target: { value: ' Bitter ' } })
  expect(window.location.search).toBe('?q=Bitter')

  fireEvent.click(screen.getByRole('button', { name: 'slab' }))
  expect(window.location.search).toBe('?q=Bitter&category=slab')

  chooseScript('Latin')
  expect(window.location.search).toBe('?q=Bitter&category=slab&script=Latin')

  chooseSort('Designer')
  expect(window.location.search).toBe(
    '?q=Bitter&category=slab&script=Latin&sort=designer',
  )

  chooseSort('Name A–Z')
  expect(window.location.search).toBe('?q=Bitter&category=slab&script=Latin')

  fireEvent.change(searchbox(), { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: 'All' }))
  chooseScript('All scripts')
  expect(window.location.search).toBe('')
})

test('shows the empty state and clears every filter', () => {
  render(<FontIndex fonts={fonts} />)

  fireEvent.click(screen.getByRole('button', { name: 'serif' }))
  chooseScript('Arabic')
  expect(screen.getByText(/No fonts match/).textContent).toBe(
    'No fonts match these filters.',
  )

  fireEvent.change(searchbox(), { target: { value: 'zzz' } })
  expect(screen.getByText(/No fonts match/).textContent).toBe(
    'No fonts match “zzz”.',
  )
  expect(rowHrefs()).toEqual([])

  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(searchbox().value).toBe('')
  expect(scriptValue()).toBe('All scripts')
  expect(
    screen.getByRole('button', { name: 'All' }).getAttribute('aria-pressed'),
  ).toBe('true')
  expect(rowHrefs()).toHaveLength(4)
  expect(window.location.search).toBe('')
})

test('restores filters from history on popstate', () => {
  render(<FontIndex fonts={fonts} />)

  act(() => {
    setUrl('/?q=arabic&category=display&script=Arabic&sort=name-desc')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })

  expect(searchbox().value).toBe('arabic')
  expect(
    screen
      .getByRole('button', { name: 'display' })
      .getAttribute('aria-pressed'),
  ).toBe('true')
  expect(scriptValue()).toBe('Arabic')
  expect(sortValue()).toBe('Name Z–A')
  expect(rowHrefs()).toEqual(['/fonts/nadia/'])
})

test('falls back to name sort on popstate with an unknown sort', () => {
  render(<FontIndex fonts={fonts} />)

  act(() => {
    setUrl('/?sort=bogus')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })

  expect(sortValue()).toBe('Name A–Z')
  expect(rowHrefs()).toHaveLength(4)
})
