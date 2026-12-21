// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { FontRow } from '@/components/FontRow'
import { INDEX_URL_KEY } from '@/lib/font-index'
import type { FontIndexEntry } from '@/lib/font-index'

const font: FontIndexEntry = {
  id: 'bitter',
  name: 'Bitter',
  designers: ['Sol Matas'],
  description: 'Une description. A slab serif.',
  descriptionParts: [
    { text: 'Une description. ', lang: 'fr' },
    { text: 'A slab serif.' },
  ],
  category: 'slab',
  scripts: ['Latin', 'Cyrillic'],
  project: 'Torneo 2020',
  specimenFamily: 'bitter',
}

let observers: MockIntersectionObserver[] = []

class MockIntersectionObserver {
  root = null
  rootMargin: string
  thresholds: readonly number[] = []
  observed: Element[] = []
  disconnected = false

  constructor(
    private readonly callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.rootMargin = options?.rootMargin ?? ''
    observers.push(this)
  }

  observe(element: Element) {
    this.observed.push(element)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  trigger(isIntersecting: boolean) {
    this.callback(
      this.observed.map(
        (target) => ({ isIntersecting, target }) as IntersectionObserverEntry,
      ),
      this as unknown as IntersectionObserver,
    )
  }
}

function stubObserver() {
  observers = []
  vi.stubGlobal(
    'IntersectionObserver',
    MockIntersectionObserver as unknown as typeof IntersectionObserver,
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
})

test('renders row metadata, tags and the bilingual description', () => {
  const { container } = render(
    <ul>
      <FontRow font={font} index={41} />
    </ul>,
  )

  const link = screen.getByRole('link')
  expect(link.getAttribute('href')).toBe('/fonts/bitter/')
  expect(screen.getByText('042')).toBeTruthy()
  expect(screen.getByText('Bitter')).toBeTruthy()
  expect(screen.getByText('Sol Matas')).toBeTruthy()
  expect(screen.getByText('slab')).toBeTruthy()
  expect(screen.getByText('Torneo 2020')).toBeTruthy()
  expect(screen.getByText('Cyrillic')).toBeTruthy()
  expect(screen.queryByText('Latin')).toBeNull()
  expect(link.textContent).toContain('Une description. A slab serif.')
  const french = container.querySelector('span[lang="fr"]')
  expect(french?.textContent).toBe('Une description. ')
  const row = container.querySelector('li') as HTMLElement
  expect(row.classList.contains('font-row')).toBe(true)
  expect(row.style.animationDelay).toBe('96ms')
  expect(link.classList.contains('font-row-link')).toBe(true)
  expect(screen.getByText('Bitter').classList.contains('font-row-name')).toBe(
    true,
  )
})

test('lazy-loads the specimen when the row intersects the viewport', () => {
  stubObserver()
  const { container } = render(
    <ul>
      <FontRow font={font} index={0} />
    </ul>,
  )

  expect(screen.getByText('Bitter').style.fontFamily).toBe('')
  const row = container.querySelector('li') as HTMLElement
  const rowObserver = observers.find((observer) =>
    observer.observed.includes(row),
  )
  expect(rowObserver).toBeDefined()
  expect(rowObserver?.rootMargin).toBe('400px 0px')

  act(() => rowObserver?.trigger(false))
  expect(screen.getByText('Bitter').style.fontFamily).toBe('')

  act(() => rowObserver?.trigger(true))
  expect(screen.getByText('Bitter').style.fontFamily).toContain('bitter')
  expect(rowObserver?.disconnected).toBe(true)
})

test('shows the specimen immediately without IntersectionObserver', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  render(
    <ul>
      <FontRow font={font} index={0} />
    </ul>,
  )

  expect(screen.getByText('Bitter').style.fontFamily).toContain('bitter')
})

test('remembers the index URL when the row is clicked', () => {
  window.history.replaceState(null, '', '/?q=bitter&sort=designer')
  render(
    <ul>
      <FontRow font={font} index={0} />
    </ul>,
  )
  const link = screen.getByRole('link')
  link.addEventListener('click', (event) => event.preventDefault())

  fireEvent.click(link)

  expect(sessionStorage.getItem(INDEX_URL_KEY)).toBe('/?q=bitter&sort=designer')
})

test('ignores unavailable session storage when clicked', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  render(
    <ul>
      <FontRow font={font} index={0} />
    </ul>,
  )
  const link = screen.getByRole('link')
  link.addEventListener('click', (event) => event.preventDefault())

  expect(() => fireEvent.click(link)).not.toThrow()
})
