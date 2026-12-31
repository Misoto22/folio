import { expect, test, type Page } from '@playwright/test'
import { misfits } from './fit'
import { ROUTES } from './routes'
import { settle } from './settle'

/**
 * Every page, with everything on it opened.
 *
 * A resting page passed every check this suite had while its theme panel, one
 * click and one tab away, scrolled sideways and left an option standing outside
 * its own track. So each menu, panel, dialog and tab strip on each page is
 * opened here and measured while it is open.
 *
 * English at a desktop's width in light, Chinese at a phone's in dark: the two
 * languages share every component, so between them both widths, both modes and
 * both lengths of word are covered without sweeping the site four times.
 */

/** How many panels and tabs one page may cost. The longest page has fewer. */
const MOST = 24

/** A specimen, which opens itself and answers to nobody, is `inert` and left out. */
const TRIGGER =
  '[aria-haspopup]:not([aria-disabled="true"], [inert] *), [role="combobox"]:not([inert] *)'

/** The panel this trigger controls, or whichever it has just put on the page. */
const PANEL = '[data-radix-popper-content-wrapper], [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

async function openAll(page: Page, scope: string): Promise<string[]> {
  const faults: string[] = []
  const triggers = page.locator(scope).locator(TRIGGER)
  for (let index = 0; index < Math.min(await triggers.count(), MOST); index++) {
    const trigger = triggers.nth(index)
    if (!(await trigger.isVisible()) || !(await trigger.isEnabled())) continue
    // An inline command list is a combobox that is never closed.
    if ((await trigger.getAttribute('aria-expanded')) === 'true') continue
    await trigger.focus()
    await page.keyboard.press((await trigger.getAttribute('role')) === 'combobox' ? 'ArrowDown' : 'Enter')
    const isOpen = await expect(trigger)
      .toHaveAttribute('aria-expanded', 'true', { timeout: 1000 })
      .then(() => true, () => false)
    if (!isOpen) continue
    await settle(page)
    const label = `open ${index + 1}`
    faults.push(...(await misfits(page, PANEL)).map((fault) => `${label}: ${fault}`))
    const tabs = page.locator(PANEL).locator('[role="tab"][aria-selected="false"]')
    for (let left = await tabs.count(); left > 0; left--) {
      await tabs.nth(left - 1).click()
      await settle(page)
      faults.push(...(await misfits(page, PANEL)).map((fault) => `${label}, another tab: ${fault}`))
    }
    await page.keyboard.press('Escape')
    await expect(trigger).not.toHaveAttribute('aria-expanded', 'true')
    // A closing panel hands the focus back when it has gone, not when it is told to go.
    await expect(trigger).toBeFocused()
  }
  return faults
}

for (const route of ROUTES) {
  const isChinese = route.startsWith('/zh/')
  test.describe(route, () => {
    test.use({
      viewport: isChinese ? { width: 390, height: 844 } : { width: 1280, height: 900 },
      contextOptions: { reducedMotion: 'reduce' },
    })

    test('holds everything it opens', async ({ page }) => {
      test.slow()
      await page.addInitScript((mode) => localStorage.setItem('folio-mode', mode), isChinese ? 'dark' : 'light')
      await page.goto(route)
      await settle(page)

      const faults = await misfits(page, 'main')
      faults.push(...(await openAll(page, 'main')))

      const tabs = page.locator('main [role="tab"]')
      for (let index = 0; index < Math.min(await tabs.count(), MOST); index++) {
        const tab = tabs.nth(index)
        if (!(await tab.isVisible()) || !(await tab.isEnabled())) continue
        if (await tab.evaluate((el) => Boolean(el.closest('[inert]')) || el.getAttribute('aria-selected') === 'true')) continue
        await tab.click()
        await settle(page)
        faults.push(...(await misfits(page, 'main')).map((fault) => `tab ${index + 1}: ${fault}`))
      }
      expect([...new Set(faults)]).toEqual([])
    })
  })
}

/** The bar is the same on every page, so its panels are opened once a language. */
for (const route of ['/', '/zh/', '/themes/', '/zh/themes/']) {
  for (const width of [390, 1280]) {
    test(`the bar and rail of ${route} hold what they open at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(route)
      await settle(page)
      expect(await misfits(page, 'header, .folio-rail')).toEqual([])
      expect(await openAll(page, 'header')).toEqual([])
    })
  }
}
