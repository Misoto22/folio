import { expect, test } from '@playwright/test'
import { BRAND_NAME } from '../src/lib/brand'

/**
 * The page's two ends.
 *
 * Both used to fail the same way and for the same reason: the site's own name
 * was carried by whatever happened to be on screen. The masthead had no mark
 * and lost the wordmark entirely once the sidebar was collapsed or the viewport
 * went narrow, and the page had no footer at all — it ran out of content and
 * stopped. These are the assertions that would have caught either.
 */

test('the brand is on screen in every state of the sidebar', async ({ page }) => {
  await page.goto('/components/button/')
  // Anchored, because a role name is matched as a substring and "Folio" is
  // inside "Portfolio". The rail's link also carries the tagline after it.
  const brand = page.getByRole('link', { name: new RegExp(`^${BRAND_NAME}`) })

  // Docked: the rail's own head carries it.
  await expect(brand.first()).toBeVisible()
  expect(await brand.count()).toBeGreaterThan(0)

  // Collapsed: the aside goes `lg:hidden`, and the wordmark used to go with it.
  await page.getByRole('button', { name: 'Collapse the sidebar' }).click()
  await expect(page.getByRole('button', { name: 'Show the sidebar' })).toBeVisible()
  const inHeader = page.locator('header').getByRole('link', { name: BRAND_NAME, exact: true })
  await expect(inHeader).toBeVisible()

  // And it is a mark, not only type — an <svg> inside the link.
  await expect(inHeader.locator('svg')).toHaveCount(1)
})

test('the current section is marked by more than a step of grey', async ({ page }) => {
  await page.goto('/components/button/')
  const current = page.getByRole('navigation', { name: 'Sections' }).getByRole('link', {
    name: 'Components',
  })

  await expect(current).toHaveAttribute('aria-current', 'page')
  // Ink and weight both. The label's colour alone was carrying this, and one
  // step of grey is not a state anyone can see.
  const other = page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Themes' })
  const styleOf = (link: typeof current) =>
    link.evaluate((el) => [getComputedStyle(el).color, Number(getComputedStyle(el).fontWeight)] as const)
  const [[ink, weight], [quietInk, quietWeight]] = [await styleOf(current), await styleOf(other)]
  expect(ink).not.toBe(quietInk)
  expect(weight).toBeGreaterThan(quietWeight)
})

/**
 * Nothing a page demonstrates may cover the masthead.
 *
 * A preview renders real components, and `SiteNavigation` is `position: fixed`
 * to the top of its containing block. The preview frames established none, so
 * the example's opaque header escaped its card, pinned itself to the top of the
 * WINDOW at the masthead's own z-index and, being later in the document, painted
 * over it: the page listing it read as a page with no navigation at all.
 *
 * The index is the case that matters most. It renders every family's first
 * example as a thumbnail, SiteNavigation's among them in the Website group, so
 * the whole catalogue page is where one escaped header would land.
 */
for (const path of ['/components/', '/zh/components/', '/components/site-navigation/']) {
  test(`${path}: the masthead is the topmost thing where it sits`, async ({ page }) => {
    await page.goto(path)
    const masthead = page.locator('header').filter({
      has: page.getByRole('button', { name: /Switch to the (light|dark) theme|切换到(暗|亮)色主题/ }),
    })
    await expect(masthead).toBeVisible()
    // Thumbnails mount as they come near the window, so the index is scrolled to
    // the one that matters; without it on the page this would pass by measuring
    // nothing.
    if (!path.includes('site-navigation')) {
      // More than once: the thumbnails above it grow as they mount, and carry
      // the one that matters back down out of reach.
      const card = page.locator('main a[href$="/components/site-navigation/"]')
      await expect(async () => {
        await card.scrollIntoViewIfNeeded()
        await expect(page.locator('.folio-site-navigation').first()).toBeAttached({ timeout: 500 })
      }).toPass()
    }
    await expect(page.locator('.folio-site-navigation').first()).toBeAttached()

    const cover = await masthead.evaluate((header) => {
      const box = header.getBoundingClientRect()
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      if (!hit || !header.contains(hit)) return hit?.closest('header')?.className ?? hit?.tagName ?? 'nothing'
      // Hit-testing alone passes the index: its thumbnails are `inert` and
      // `pointer-events: none`, so a header drawn over the masthead from one of
      // them is skipped by `elementFromPoint` while being all a reader sees.
      for (const example of document.querySelectorAll('.folio-site-navigation')) {
        const r = example.getBoundingClientRect()
        if (r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top) {
          return example.className
        }
      }
      return null
    })
    expect(cover, 'something is painted over the masthead').toBeNull()
  })
}

/**
 * The package's class prefix became `folio-` by codemod, and a half-renamed
 * pair fails silently: markup carrying `folio-wide` against a stylesheet still
 * selecting the old name renders unstyled, and nothing throws. So these pages —
 * article scoping, a reduced-motion hook, a website composition, and the index
 * that mounts every family's first example — are checked in the built output
 * for any class, attribute or stylesheet rule still on the retired prefix.
 */
for (const path of ['/components/article/', '/components/collapsible/', '/components/site-navigation/', '/components/']) {
  test(`${path}: no class, attribute or rule is left on the retired prefix`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('[class*="folio-"], [data-folio-animated], [data-folio-article]').first()).toBeAttached()

    const found = await page.evaluate(() => {
      const retired = /(?:^|[^A-Za-z0-9_])m22[-:]/
      const hits: string[] = []
      for (const el of document.querySelectorAll('*')) {
        for (const token of el.classList) if (retired.test(token)) hits.push(`class ${token}`)
        for (const attr of el.getAttributeNames()) if (retired.test(attr)) hits.push(`attribute ${attr}`)
        const style = el.getAttribute('style')
        if (style && retired.test(style)) hits.push(`style ${style}`)
      }
      for (const sheet of document.styleSheets) {
        for (const rule of sheet.cssRules) if (retired.test(rule.cssText)) hits.push(`rule ${rule.cssText.slice(0, 80)}`)
      }
      return hits
    })
    expect(found).toEqual([])
  })
}

test('every page ends in a footer rather than in whitespace', async ({ page }) => {
  await page.goto('/components/button/')
  const footer = page.getByRole('contentinfo')

  await expect(footer).toBeVisible()
  await expect(footer.getByRole('link', { name: 'Principles' })).toBeVisible()
  await expect(footer.getByRole('link', { name: 'GitHub' })).toBeVisible()

  // The version is read off the changelog the site already generates, so it
  // cannot disagree with the release it names.
  await expect(footer.getByText(/@misoto22\/folio v\d+\.\d+\.\d+/)).toBeVisible()

  // A short page must not leave the footer stranded halfway up the viewport.
  await page.goto('/themes/')
  const box = (await page.getByRole('contentinfo').boundingBox())!
  const viewport = page.viewportSize()!
  expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 1)
})

for (const width of [1024, 1280, 1440]) {
  test(`at ${width}px the page's words stand clear of what is beside them`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/templates/')
    const box = (selector: string) =>
      page.locator(selector).first().evaluate((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        const { left, right, top } = range.getBoundingClientRect()
        return { left, right, top }
      })

    const search = (await page.getByRole('button', { name: /Search/ }).first().boundingBox())!
    expect((await box('header nav[aria-label="Sections"]')).right).toBeLessThan(search.x)

    // The wall of screens is drawn from 80rem up, in white under white words.
    const screens = await page.locator('.folio-wall-screen').evaluateAll((all) =>
      all.map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0).map(({ left, bottom }) => ({ left, bottom })),
    )
    expect(screens).toHaveLength(width >= 1280 ? 3 : 0)
    const words = Math.max((await box('.folio-intro h1')).right, (await box('.folio-intro p')).right)
    const strip = (await page.locator('.folio-strip').boundingBox())!.y
    for (const screen of screens) {
      expect(screen.left).toBeGreaterThan(words)
      expect(screen.bottom).toBeLessThan(strip)
    }
  })
}
