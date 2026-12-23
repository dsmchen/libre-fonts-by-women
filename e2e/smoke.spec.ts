import { expect, test } from '@playwright/test'
import { openIndex, openPage } from './support/navigation'

test.describe('catalogue smoke tests', () => {
  test('search, category, script and sort sync with the URL', async ({
    page,
  }) => {
    await openIndex(page)

    const search = page.getByRole('searchbox', { name: 'Search fonts' })
    const rows = page.locator('ol > li')

    await expect(rows).toHaveCount(93)
    await expect(page.getByText('93 of 93')).toBeVisible()

    await search.fill('Bitter')
    await expect(page).toHaveURL(/\?q=Bitter$/)
    await expect(rows).toHaveCount(1)

    await page.getByRole('button', { name: 'slab' }).click()
    await expect(page).toHaveURL(/category=slab/)

    await page.getByRole('button', { name: /Filter by script/ }).click()
    await page.getByRole('menuitemradio', { name: 'Cyrillic' }).click()
    await expect(page).toHaveURL(/script=Cyrillic/)

    await page.getByRole('button', { name: /Sort fonts/ }).click()
    await page.getByRole('menuitemradio', { name: 'Designer' }).click()
    await expect(page).toHaveURL(/sort=designer/)

    await expect(page.getByText('1 of 93')).toBeVisible()
    await expect(page.locator('ol > li a')).toHaveAttribute(
      'href',
      '/fonts/bitter/',
    )

    await page.reload()
    await expect(search).toHaveValue('Bitter')
    await expect(page.getByRole('button', { name: 'slab' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(
      page.getByRole('button', { name: 'Filter by script: Cyrillic' }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Sort fonts: Designer' }),
    ).toBeVisible()
    await expect(page.locator('ol > li')).toHaveCount(1)
  })

  test('empty state clears every filter and the URL', async ({ page }) => {
    await openIndex(page, '/?q=zzz')

    const search = page.getByRole('searchbox', { name: 'Search fonts' })
    await expect(search).toHaveValue('zzz')
    await expect(page.getByText('No fonts match “zzz”.')).toBeVisible()

    await page.getByRole('button', { name: 'Clear filters' }).click()

    await expect(search).toHaveValue('')
    await expect.poll(() => new URL(page.url()).search).toBe('')
    await expect(page.locator('ol > li')).toHaveCount(93)
  })

  test('theme preference persists across reloads, pages and tabs', async ({
    page,
    context,
  }) => {
    await openIndex(page)

    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'system')

    await page.getByRole('button', { name: 'Color theme' }).click()
    await page.getByRole('menuitemradio', { name: 'Dark' }).click()

    await expect(html).toHaveAttribute('data-theme', 'dark')
    expect(await page.evaluate(() => localStorage.getItem('lfw-theme'))).toBe(
      'dark',
    )

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')

    await page.goto('/about/')
    await expect(html).toHaveAttribute('data-theme', 'dark')

    const second = await context.newPage()
    await openIndex(second)
    await expect(second.locator('html')).toHaveAttribute('data-theme', 'dark')

    await second.getByRole('button', { name: 'Color theme' }).click()
    await second.getByRole('menuitemradio', { name: 'Light' }).click()
    await expect(second.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(html).toHaveAttribute('data-theme', 'light')

    await second.close()
    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'light')
  })

  test('search and dropdown keyboard shortcuts work end to end', async ({
    page,
  }) => {
    await openIndex(page)

    const search = page.getByRole('searchbox', { name: 'Search fonts' })
    await page.keyboard.press('/')
    await expect(search).toBeFocused()

    await page.keyboard.press('Control+K')
    await expect(search).toBeFocused()

    await search.fill('Bitter')
    await page.keyboard.press('Escape')
    await expect(search).toHaveValue('')
    await expect(search).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(search).not.toBeFocused()

    const script = page.getByRole('button', {
      name: 'Filter by script: All scripts',
    })
    await script.focus()
    await page.keyboard.press('ArrowDown')
    await expect(
      page.getByRole('menuitemradio', { name: 'All scripts' }),
    ).toBeFocused()

    await page.keyboard.press('ArrowDown')
    const latin = page.getByRole('menuitemradio', { name: 'Latin' })
    await expect(latin).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(
      page.getByRole('button', { name: 'Filter by script: Latin' }),
    ).toBeFocused()
    await expect(page).toHaveURL(/script=Latin/)

    const theme = page.getByRole('button', { name: 'Color theme' })
    await theme.click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(theme).toBeFocused()
  })

  test('font page arrow keys navigate unless typing in the sample field', async ({
    page,
  }) => {
    await openPage(page, '/fonts/bitter/')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Bitter' }),
    ).toBeVisible()

    const next = page.getByRole('link', { name: /^Next/ })
    await expect(next).toBeVisible()
    const nextHref = await next.getAttribute('href')
    expect(nextHref).toMatch(/^\/fonts\/[^/]+\/$/)

    const sample = page.getByLabel('Edit sample')
    await sample.fill('Testing')
    await sample.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page).toHaveURL(/\/fonts\/bitter\/$/)

    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    })
    await page.keyboard.press('ArrowRight')
    await page.waitForURL((url) => url.pathname === nextHref)
  })

  test('font page weight and style controls preview vendored static faces', async ({
    page,
  }) => {
    await openPage(page, '/fonts/caladea/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const preview = () =>
      sample.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          family: style.fontFamily,
          style: style.fontStyle,
          weight: style.fontWeight,
        }
      })

    await expect.poll(preview).toEqual({
      family: expect.stringContaining('caladearegular'),
      style: 'normal',
      weight: '400',
    })

    await page.getByRole('button', { name: '700', exact: true }).click()
    await expect.poll(preview).toEqual({
      family: expect.stringContaining('caladeabold'),
      style: 'normal',
      weight: '700',
    })

    await page.getByRole('button', { name: 'Italic', exact: true }).click()
    await expect.poll(preview).toEqual({
      family: expect.stringContaining('caladeabold_italic'),
      style: 'italic',
      weight: '700',
    })
  })

  test('League Gothic exposes italic faces alongside its variable roman', async ({
    page,
  }) => {
    await openPage(page, '/fonts/league-gothic/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)

    const styles = page.locator('section[aria-labelledby="styles"] li')
    await expect(styles).toHaveCount(3)
    await expect(styles.filter({ hasText: 'Variable' })).toHaveCount(1)
    await expect(styles.filter({ hasText: 'Italic' })).toHaveCount(2)
    await expect(page.getByRole('group', { name: 'Style' })).toBeVisible()

    await page.getByRole('button', { name: 'Italic', exact: true }).click()
    await expect.poll(family).toContain('league_gothicitalic')
    await expect(page.getByRole('slider')).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: 'Standard', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: 'Condensed', exact: true }).click()
    await expect.poll(family).toContain('league_gothiccondensed_italic')

    await page.getByRole('button', { name: 'Roman', exact: true }).click()
    await expect.poll(family).toContain('league-gothic-variable')
    await expect(page.getByRole('slider')).toHaveCount(1)
  })

  test('Andada small caps faces are labelled and selectable', async ({
    page,
  }) => {
    await openPage(page, '/fonts/andada/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const preview = () =>
      sample.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          family: style.fontFamily,
          style: style.fontStyle,
          weight: style.fontWeight,
        }
      })

    await expect.poll(preview).toEqual({
      family: expect.stringContaining('andadaregular'),
      style: 'normal',
      weight: '400',
    })

    const styles = page.locator('section[aria-labelledby="styles"] li')
    await expect(styles).toHaveCount(8)
    await expect(
      page.locator('section[aria-labelledby="styles"] li', {
        hasText: 'Small caps',
      }),
    ).toHaveCount(4)

    await page.getByRole('button', { name: 'Small caps', exact: true }).click()
    await expect.poll(preview).toEqual({
      family: expect.stringContaining('andada_scregular'),
      style: 'normal',
      weight: '400',
    })

    await page.getByRole('button', { name: '700', exact: true }).click()
    await expect.poll(preview).toEqual({
      family: expect.stringContaining('andada_scbold'),
      style: 'normal',
      weight: '700',
    })

    await page.getByRole('button', { name: 'Italic', exact: true }).click()
    await expect.poll(preview).toEqual({
      family: expect.stringContaining('andada_scbold_italic'),
      style: 'italic',
      weight: '700',
    })
  })

  test('Degheest Basalte exposes Fond and Volume faces in the specimen', async ({
    page,
  }) => {
    await openPage(page, '/fonts/degheest-basalte/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)

    await expect.poll(family).toContain('Basalte-Fond')
    const styles = page.locator('section[aria-labelledby="styles"] li')
    await expect(styles).toHaveCount(2)
    await expect(styles.filter({ hasText: 'Fond' })).toHaveCount(1)
    await expect(styles.filter({ hasText: 'Volume' })).toHaveCount(1)
    await expect(page.getByRole('group', { name: 'Face' })).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Fond', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page.getByRole('button', { name: 'Volume', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false')

    await page.getByRole('button', { name: 'Volume', exact: true }).click()
    await expect.poll(family).toContain('Basalte-Volume')
    await expect(
      page.getByRole('button', { name: 'Volume', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('font page ships only the complete Ácrata Regular face', async ({
    page,
  }) => {
    await openPage(page, '/fonts/acrata/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    await expect(sample).toHaveCSS('font-family', /acrata/)
    await expect(sample).toHaveCSS('font-weight', '400')
    await expect(page.getByRole('group', { name: 'Weight' })).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '700', exact: true }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '900', exact: true }),
    ).toHaveCount(0)
    await expect(
      page.locator('section[aria-labelledby="styles"] li'),
    ).toHaveCount(1)
  })

  test('Lexend exposes all seven width faces as variable fonts', async ({
    page,
  }) => {
    await openPage(page, '/fonts/lexend/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)

    await expect(page.getByRole('slider')).toHaveCount(1)
    await expect(page.getByRole('group', { name: 'Face' })).toBeVisible()
    for (const label of [
      'Deca',
      'Exa',
      'Giga',
      'Mega',
      'Peta',
      'Tera',
      'Zetta',
    ]) {
      await expect(
        page.getByRole('button', { name: label, exact: true }),
      ).toBeVisible()
    }
    await expect(
      page.locator('section[aria-labelledby="styles"] li'),
    ).toHaveCount(7)
    await expect(
      page.locator('section[aria-labelledby="styles"] li').filter({
        hasText: '100–900',
      }),
    ).toHaveCount(7)

    await page.getByRole('button', { name: 'Exa', exact: true }).click()
    await expect.poll(family).toContain('lexend-exa-variable')
    await expect(page.getByRole('slider')).toHaveCount(1)
    await expect(
      page.getByRole('button', { name: 'Exa', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: 'Deca', exact: true }).click()
    await expect.poll(family).toContain('lexend-deca-variable')
    await expect(page.getByRole('slider')).toHaveCount(1)
  })

  test('Palanquin keeps weight selection within the selected face', async ({
    page,
  }) => {
    await openPage(page, '/fonts/palanquin/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)

    await expect(
      page.getByRole('button', { name: 'Standard', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page.getByRole('button', { name: '100', exact: true }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Dark', exact: true }).click()
    await expect.poll(family).toContain('palanquin_darkregular')
    await expect(
      page.getByRole('button', { name: '100', exact: true }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '400', exact: true }),
    ).toBeVisible()

    await page.getByRole('button', { name: '500', exact: true }).click()
    await expect.poll(family).toContain('palanquin_darkmedium')
    await expect(
      page.getByRole('button', { name: 'Dark', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: '400', exact: true }).click()
    await expect.poll(family).toContain('palanquin_darkregular')
    await expect(
      page.getByRole('button', { name: 'Dark', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('Delius scopes weight controls to the Unicase face', async ({
    page,
  }) => {
    await openPage(page, '/fonts/delius/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)

    await expect(
      page.getByRole('button', { name: 'Standard', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('group', { name: 'Weight' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Unicase', exact: true }).click()
    await expect.poll(family).toContain('delius_unicaseregular')
    await expect(page.getByRole('group', { name: 'Weight' })).toBeVisible()
    await expect(
      page.getByRole('button', { name: '700', exact: true }),
    ).toBeVisible()

    await page.getByRole('button', { name: '700', exact: true }).click()
    await expect.poll(family).toContain('delius_unicasebold')
    await expect(page.getByRole('group', { name: 'Face' })).toHaveCount(0)

    await page.getByRole('button', { name: '400', exact: true }).click()
    await expect(page.getByRole('group', { name: 'Face' })).toBeVisible()
    await page.getByRole('button', { name: 'Standard', exact: true }).click()
    await expect.poll(family).toContain('deliusregular')
    await expect(page.getByRole('group', { name: 'Weight' })).toHaveCount(0)
  })

  test('PT Sans hides style controls for the Caption face', async ({
    page,
  }) => {
    await openPage(page, '/fonts/pt-sans/')

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)

    await expect(
      page.getByRole('button', { name: 'Standard', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('group', { name: 'Style' })).toBeVisible()

    await page.getByRole('button', { name: 'Caption', exact: true }).click()
    await expect.poll(family).toContain('pt_sans_captionregular')
    await expect(page.getByRole('group', { name: 'Style' })).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '700', exact: true }),
    ).toBeVisible()

    await page.getByRole('button', { name: '700', exact: true }).click()
    await expect.poll(family).toContain('pt_sans_captionbold')
    await expect(page.getByRole('group', { name: 'Style' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Standard', exact: true }).click()
    await expect.poll(family).toContain('pt_sansbold')
    await expect(page.getByRole('group', { name: 'Style' })).toBeVisible()
  })

  test('Yaldevi labels the Colombo variable face and Jaffna statics', async ({
    page,
  }) => {
    await openPage(page, '/fonts/yaldevi/')
    await expect(page.getByText('Latin, Sinhala, Tamil')).toBeVisible()

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const family = () =>
      sample.evaluate((element) => getComputedStyle(element).fontFamily)
    const styles = page.locator('section[aria-labelledby="styles"] li')

    await expect(styles).toHaveCount(7)
    await expect(styles.filter({ hasText: 'Colombo' })).toHaveCount(1)
    await expect(styles.filter({ hasText: 'Jaffna' })).toHaveCount(6)
    await expect(styles.filter({ hasText: '200–700' })).toHaveCount(1)
    await expect(styles.first()).toContainText('200')
    await expect(styles.first()).toContainText('Jaffna')
    await expect(
      page.getByRole('button', { name: 'Colombo', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('slider')).toHaveCount(1)

    await page.getByRole('button', { name: 'Jaffna', exact: true }).click()
    await expect.poll(family).toContain('yaldevi_jaffnaregular')
    await expect(page.getByRole('slider')).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '200', exact: true }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: '700', exact: true }),
    ).toBeVisible()

    for (const [weight, face] of [
      [200, 'yaldevi_jaffnaextralight'],
      [300, 'yaldevi_jaffnalight'],
      [400, 'yaldevi_jaffnaregular'],
      [500, 'yaldevi_jaffnamedium'],
      [600, 'yaldevi_jaffnasemibold'],
      [700, 'yaldevi_jaffnabold'],
    ] as const) {
      await page
        .getByRole('button', { name: String(weight), exact: true })
        .click()
      await expect.poll(family).toContain(face)
      await expect(page.getByRole('group', { name: 'Face' })).toBeVisible()
      await expect(
        page.getByRole('button', { name: 'Colombo', exact: true }),
      ).toBeVisible()
    }

    await page.getByRole('button', { name: 'Colombo', exact: true }).click()
    await expect.poll(family).toContain('yaldevi-variable')
    await expect(page.getByRole('slider', { name: /Weight/ })).toHaveValue(
      '700',
    )
    await expect(page.getByRole('group', { name: 'Face' })).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Jaffna', exact: true }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Jaffna', exact: true }).click()
    await expect.poll(family).toContain('yaldevi_jaffnabold')
  })

  test('every variable-axis family exposes live axis controls', async ({
    page,
  }) => {
    const ids = [
      'bitter',
      'catamaran',
      'fraunces',
      'inclusive-sans',
      'kreon',
      'league-gothic',
      'league-spartan',
      'literata',
      'lexend',
      'montserrat',
      'rasa',
      'ruda',
      'signika',
      'yaldevi',
    ]

    for (const id of ids) {
      await openPage(page, `/fonts/${id}/`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(
        page.getByRole('group', { name: 'Variable axes' }),
      ).toBeVisible()
      expect(await page.getByRole('slider').count()).toBeGreaterThan(0)
      await expect(
        page.locator('section[aria-label="Specimen"] p').first(),
      ).toHaveCSS('font-family', /-variable/i)
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready
        return [...document.fonts]
          .filter((face) => face.family.includes('-variable'))
          .filter((face) => face.status === 'loaded').length
      })
      expect(loaded).toBeGreaterThan(0)
    }
  })

  test('variable-axis sliders preview Fraunces weight and style', async ({
    page,
  }) => {
    await openPage(page, '/fonts/fraunces/')

    const styles = page.locator('section[aria-labelledby="styles"] li')
    await expect(styles).toHaveCount(2)
    await expect(styles.filter({ hasText: '300' })).toHaveCount(0)

    const sample = page.locator('section[aria-label="Specimen"] p').first()
    const preview = () =>
      sample.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          family: style.fontFamily,
          style: style.fontStyle,
          variation: style.fontVariationSettings,
          weight: style.fontWeight,
        }
      })

    await expect.poll(preview).toMatchObject({
      family: expect.stringContaining('fraunces-variable'),
      style: 'normal',
      weight: '400',
    })

    const weight = page.getByRole('slider', { name: /Weight/ })
    await weight.focus()
    await page.keyboard.press('End')
    await expect(weight).toHaveValue('900')
    await expect
      .poll(async () => (await preview()).variation)
      .toMatch(/wght[^0-9]+900/)
    await expect.poll(async () => (await preview()).weight).toBe('900')

    const wonk = page.getByRole('switch', { name: /Wonk/ })
    const wonkTrack = wonk.locator('xpath=following-sibling::span').first()
    await expect(wonk).not.toBeChecked()
    await wonkTrack.click()
    await expect(wonk).toBeChecked()
    await expect
      .poll(async () => (await preview()).variation)
      .toMatch(/WONK[^0-9]+1/)
    await wonkTrack.click()
    await expect(wonk).not.toBeChecked()
    await expect
      .poll(async () => (await preview()).variation)
      .toMatch(/WONK[^0-9]+0/)

    await page.getByRole('button', { name: 'Italic', exact: true }).click()
    await expect.poll(preview).toMatchObject({
      family: expect.stringContaining('fraunces-variable'),
      style: 'italic',
      weight: '900',
    })
    expect((await preview()).variation).toMatch(/wght[^0-9]+900/)

    await expect
      .poll(() =>
        page.evaluate(async () => {
          await document.fonts.ready
          return [...document.fonts]
            .filter((face) => face.family.includes('fraunces-variable'))
            .map((face) => face.status)
        }),
      )
      .toContain('loaded')
  })
})

test.describe('375px viewport', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('index stays within the viewport and filters remain usable', async ({
    page,
  }) => {
    await openIndex(page)
    await expect(
      page.getByRole('heading', { name: 'Libre fonts by women designers.' }),
    ).toBeVisible()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)

    const pills = page.locator('.filter-pills')
    await expect(pills).toBeVisible()
    expect(
      await pills.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      ),
    ).toBe(true)
    expect(
      await pills.evaluate(
        (element) =>
          getComputedStyle(element.closest('.z-10') as Element).position,
      ),
    ).not.toBe('sticky')

    await page.getByRole('button', { name: 'slab' }).click()
    await expect(page).toHaveURL(/category=slab/)
    await expect(page.locator('ol > li')).toHaveCount(4)
    await expect(page.getByText('4 of 93')).toBeVisible()

    const sort = page.getByRole('button', { name: 'Sort fonts: Name A–Z' })
    await sort.click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()

    const box = await menu.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(375)

    await page.getByRole('menuitemradio', { name: 'Designer' }).click()
    await expect(page).toHaveURL(/sort=designer/)

    const overflowAfter = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflowAfter).toBeLessThanOrEqual(0)

    await openPage(page, '/fonts/montserrat/')
    await expect(
      page.getByRole('group', { name: 'Variable axes' }),
    ).toBeVisible()
    const weight = page.getByRole('slider', { name: /Weight/ })
    await weight.focus()
    await page.keyboard.press('End')
    await expect(weight).toHaveValue('900')
    const montserrat = page.locator('section[aria-label="Specimen"] p').first()
    await expect(montserrat).toHaveCSS('font-weight', '900')
    await expect(montserrat).toHaveCSS('font-family', /montserrat-variable/i)
    const fontOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(fontOverflow).toBeLessThanOrEqual(0)

    await openPage(page, '/fonts/fraunces/')
    await expect(
      page.getByRole('group', { name: 'Variable axes' }),
    ).toBeVisible()
    const variableOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(variableOverflow).toBeLessThanOrEqual(0)
  })
})
