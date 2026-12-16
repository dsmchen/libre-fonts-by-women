import { expect, test } from 'vitest'
import { resolveSiteUrl } from '../src/lib/site-url.js'

test('resolveSiteUrl uses an explicit URL and strips trailing slashes', () => {
  expect(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://example.com///' }),
  ).toBe('https://example.com')
})

test('resolveSiteUrl trims the explicit URL', () => {
  expect(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: '  https://example.com  ' }),
  ).toBe('https://example.com')
})

test('resolveSiteUrl prefers the explicit URL over Vercel variables', () => {
  expect(
    resolveSiteUrl({
      NEXT_PUBLIC_SITE_URL: 'https://example.com',
      VERCEL_PROJECT_PRODUCTION_URL: 'project.vercel.app',
    }),
  ).toBe('https://example.com')
})

test('resolveSiteUrl falls back to Vercel system URLs', () => {
  expect(
    resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'project.vercel.app' }),
  ).toBe('https://project.vercel.app')
  expect(resolveSiteUrl({ VERCEL_BRANCH_URL: 'branch.vercel.app' })).toBe(
    'https://branch.vercel.app',
  )
  expect(resolveSiteUrl({ VERCEL_URL: 'deploy.vercel.app' })).toBe(
    'https://deploy.vercel.app',
  )
})

test('resolveSiteUrl prefers the production URL over the deployment URL', () => {
  expect(
    resolveSiteUrl({
      VERCEL_PROJECT_PRODUCTION_URL: 'project.vercel.app',
      VERCEL_BRANCH_URL: 'branch.vercel.app',
      VERCEL_URL: 'deploy.vercel.app',
    }),
  ).toBe('https://project.vercel.app')
})

test('resolveSiteUrl defaults to localhost', () => {
  expect(resolveSiteUrl({})).toBe('http://localhost:3000')
  expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: '   ' })).toBe(
    'http://localhost:3000',
  )
})
