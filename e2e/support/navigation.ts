import { expect, type Page } from '@playwright/test'

/** Wait for the page load and client hydration to settle. */
export async function openPage(page: Page, path = '/') {
  const response = await page.goto(path)
  await page.waitForLoadState('networkidle')
  return response
}

/** Open the index and wait for its client-only shortcut hint to hydrate. */
export async function openIndex(page: Page, path = '/') {
  const response = await openPage(page, path)
  await expect(page.locator('kbd').first()).toBeAttached()
  return response
}
