import { expect, test } from 'vitest'
import {
  familyStem,
  idFromSlug,
  inferStyle,
  inferVariant,
  inferWeight,
  normaliseFamily,
  parseCredits,
  splitDesigners,
} from '../scripts/lib/import-helpers.mjs'

test('idFromSlug normalises slugs to kebab-case', () => {
  expect(idFromSlug('inclusive-sans')).toBe('inclusive-sans')
  expect(idFromSlug('InclusiveSans')).toBe('inclusive-sans')
  expect(idFromSlug('Ácrata')).toBe('acrata')
  expect(idFromSlug('--Foo Bar--')).toBe('foo-bar')
})

test('idFromSlug applies curated overrides by source slug', () => {
  expect(
    idFromSlug('degheest-FT88-Regular', {
      'degheest-FT88-Regular': 'degheest-ft88',
    }),
  ).toBe('degheest-ft88')
  expect(idFromSlug('degheest-louise', { other: 'renamed' })).toBe(
    'degheest-louise',
  )
})

test('normaliseFamily removes spaces, accents and punctuation', () => {
  expect(normaliseFamily('Inclusive Sans')).toBe('inclusivesans')
  expect(normaliseFamily('Ácrata')).toBe('acrata')
  expect(normaliseFamily('ÉSAD·GV')).toBe('esadgv')
})

test('familyStem strips stacked style suffixes', () => {
  expect(familyStem('DegheestLouiseRegular')).toBe('degheestlouise')
  expect(familyStem('degheest-louise-italic')).toBe('degheestlouise')
  expect(familyStem('Compagnon-Bold')).toBe('compagnon')
  expect(familyStem('Bitter')).toBe('bitter')
})

test('familyStem keeps words that are only a style suffix', () => {
  expect(familyStem('Regular')).toBe('regular')
})

test('parseCredits reads Degheest descriptions and multiple creators', () => {
  expect(
    parseCredits(
      'Degheest👻 Louise is part of the project “Reviving Ange Degheest” by Ange Degheest, Eugénie Bidaut and Oriane Charvieux, a sort of resurrection.',
    ),
  ).toEqual({
    name: 'Louise',
    designers: ['Ange Degheest', 'Eugénie Bidaut', 'Oriane Charvieux'],
  })
})

test('parseCredits reads French "dessinée par" credits', () => {
  expect(
    parseCredits(
      'Dauphine regular et italic, dessinée par Coline Sunier, Stéphanie Vilayphiou et Charles Mazé dans le contexte de l’ÉSAD Valence, est une typographie.',
    ),
  ).toEqual({
    name: 'Dauphine regular et italic',
    designers: ['Coline Sunier', 'Stéphanie Vilayphiou', 'Charles Mazé'],
  })
})

test('parseCredits reads English "by" credits', () => {
  expect(
    parseCredits('Bitter by Sol Matas is a contemporary slab serif.'),
  ).toEqual({
    name: 'Bitter',
    designers: ['Sol Matas'],
  })
})

test('parseCredits reads Spanish "por" credits', () => {
  expect(parseCredits('Nadia, por Ana y Bea, es una tipografía.')).toEqual({
    name: 'Nadia',
    designers: ['Ana', 'Bea'],
  })
})

test('parseCredits returns the cleaned description when no credit is present', () => {
  expect(parseCredits('A display face.')).toEqual({
    name: 'A display face',
    designers: [],
  })
})

test('splitDesigners keeps parentheses together', () => {
  expect(splitDesigners('Ana (Foo, Bar), Bea and Carla')).toEqual([
    'Ana (Foo, Bar)',
    'Bea',
    'Carla',
  ])
})

test('inferWeight maps style words to numeric weights', () => {
  expect(inferWeight('Thin')).toBe(100)
  expect(inferWeight('ExtraLight')).toBe(200)
  expect(inferWeight('Light')).toBe(300)
  expect(inferWeight('Regular')).toBe(400)
  expect(inferWeight('Medium')).toBe(500)
  expect(inferWeight('SemiBold')).toBe(600)
  expect(inferWeight('Bold')).toBe(700)
  expect(inferWeight('ExtraBold')).toBe(800)
  expect(inferWeight('Black')).toBe(900)
  expect(inferWeight('Heavy')).toBe(900)
  expect(inferWeight('Familjen Grotesk', 'familjengrotesk-bold')).toBe(700)
  expect(inferWeight('montserrat_alternatesSBdIt')).toBe(600)
  expect(inferWeight('montserrat_alternatesBdIt')).toBe(700)
  expect(inferWeight('truenosbd-webfont.woff2')).toBe(600)
  expect(inferWeight('truenosbdit-webfont.woff2')).toBe(700)
})

test('inferStyle detects italic and oblique styles', () => {
  expect(inferStyle('Italic')).toBe('italic')
  expect(inferStyle('Oblique')).toBe('italic')
  expect(inferStyle('FontIt')).toBe('italic')
  expect(inferStyle('Regular')).toBe('normal')
})

test('inferVariant detects small caps faces without matching script names', () => {
  expect(inferVariant('andada_scitalic', 'andadasc-italic-webfont.woff2')).toBe(
    'small-caps',
  )
  expect(
    inferVariant('andada_scregular', 'andadasc-regular-webfont.woff2'),
  ).toBe('small-caps')
  expect(inferVariant('andada_scbold', 'andadasc-bold-webfont.woff2')).toBe(
    'small-caps',
  )
  expect(inferVariant('FontSmallCaps')).toBe('small-caps')
  expect(
    inferVariant('pinyon_script', 'pinyonscript-regular-webfont.woff2'),
  ).toBe(undefined)
  expect(inferVariant('lily_script_oneregular')).toBe(undefined)
})
