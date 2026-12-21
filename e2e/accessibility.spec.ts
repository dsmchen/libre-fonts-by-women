import { expect, test } from '@playwright/test'
import { expectAccessible } from './support/axe'
import { openIndex, openPage } from './support/navigation'

test('index is accessible in light and dark themes', async ({
  page,
}, testInfo) => {
  await openIndex(page)
  await expectAccessible(page, testInfo, 'index light')

  await page.getByRole('button', { name: 'Color theme' }).click()
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()
  await expectAccessible(page, testInfo, 'index dark')

  await page.getByRole('button', { name: /Filter by script/ }).click()
  await expectAccessible(page, testInfo, 'script menu open')
  await page.keyboard.press('Escape')
})

test('index empty state is accessible', async ({ page }, testInfo) => {
  await openIndex(page, '/?q=zzz')
  await expectAccessible(page, testInfo, 'index empty state')
})

test('font detail page is accessible', async ({ page }, testInfo) => {
  await openPage(page, '/fonts/bitter/')
  await expectAccessible(page, testInfo, 'font detail')
})

test('variable font detail page is accessible', async ({ page }, testInfo) => {
  await openPage(page, '/fonts/fraunces/')
  await expectAccessible(page, testInfo, 'variable font detail')
})

test('about page is accessible', async ({ page }, testInfo) => {
  await openPage(page, '/about/')
  await expectAccessible(page, testInfo, 'about')
})

test('404 page is accessible', async ({ page }, testInfo) => {
  const response = await openPage(page, '/not-in-the-catalogue/')
  expect(response?.status()).toBe(404)
  await expectAccessible(page, testInfo, 'not found')
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('mobile index is accessible', async ({ page }, testInfo) => {
    await openIndex(page)
    await expectAccessible(page, testInfo, 'index mobile')
  })
})
