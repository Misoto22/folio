import { expect, test, type Page } from '@playwright/test'

/**
 * Controls that stand in one row are one height and one corner.
 *
 * A 36px search field beside a 32px button is wrong by four pixels, which is
 * enough to see and not enough for a reviewer to be sure of. So it is measured,
 * on the pages that put fields and buttons together.
 */
const ROUTES = [
  '/',
  '/themes/',
  '/components/input/',
  '/components/input-group/',
  '/components/search-field/',
  '/components/select/',
  '/components/toolbar/',
  '/templates/dashboard/',
  '/templates/settings/',
  '/templates/table-filter/',
  '/templates/login-card/',
]

/** Every button that stands beside a field without its height or its corner. */
function unevenRows(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const isDrawn = (element: Element) => {
      const style = getComputedStyle(element)
      return style.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(style.borderTopWidth) > 0
    }
    /** The box a reader sees as the field: the control's own, or its group's. */
    const boxOf = (element: Element) => {
      for (let node: Element | null = element, step = 0; node && step < 4; node = node.parentElement, step++)
        if (isDrawn(node)) return node
      return element
    }
    const corner = (element: Element) =>
      Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius), element.getBoundingClientRect().height / 2)
    const fields = [
      ...document.querySelectorAll('main :is(input:not([type=checkbox], [type=radio], [type=range]), [role=combobox])'),
    ].map(boxOf)
    const buttons = [...document.querySelectorAll('main :is(button, a):not([role=combobox])')].filter(isDrawn)

    return fields.flatMap((field) => {
      const a = field.getBoundingClientRect()
      return buttons.flatMap((button) => {
        const b = button.getBoundingClientRect()
        const gap = Math.max(b.left - a.right, a.left - b.right)
        const isBeside = gap >= 0 && gap <= 28 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > b.height * 0.6
        if (!a.height || !b.height || !isBeside) return []
        const isEven = Math.abs(a.height - b.height) <= 1 && Math.abs(corner(field) - corner(button)) <= 1
        return isEven ? [] : [`${button.textContent}: ${b.height}px r${corner(button)}, field ${a.height}px r${corner(field)}`]
      })
    })
  })
}

const WIDTHS = [1440, 390]

for (const [route, width] of ROUTES.flatMap((path) => WIDTHS.map((size) => [path, size] as const))) {
  test(`${route} at ${width}: a field and the button beside it match`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)
    await expect(page.locator('main')).toBeVisible()

    expect(await unevenRows(page)).toEqual([])
  })
}

test('a field matches the button beside it in every theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/themes/')
  const cards = page.locator('#docs-sidebar button[aria-pressed]:has([data-surface])')
  await expect(cards.first()).toBeVisible()
  for (const card of await cards.all()) {
    await card.click()
    await expect(card).toHaveAttribute('aria-pressed', 'true')
    expect(await unevenRows(page), (await card.textContent()) ?? '').toEqual([])
  }
})

test.describe('before any script runs', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })

  test('a phone is shown the page, not the navigation over it', async ({ page }) => {
    await page.goto('/')
    const box = await page.locator('#docs-sidebar').boundingBox()
    expect(box!.x + box!.width).toBeLessThanOrEqual(0)
  })
})
