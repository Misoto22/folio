import { expect, test, type Page } from '@playwright/test'
import { ROUTES } from './routes'

// What waits to be scrolled to is hidden until then, and a hidden corner is not measured.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

/**
 * The nesting law, measured: a sheet inside a sheet has the outer corner less
 * the gap between them, so the band between the two is as thick at the corner
 * as along the side.
 *
 * Only a sheet that fills the one around it is held to it. A button near a
 * card's corner is not the card's edge repeated, and takes its own radius.
 */
const RADII = ['sharp', 'soft', 'round'] as const

/** One page of each kind, for the sweeps that repeat per theme. */
const KINDS = [
  '/zh/templates/',
  '/templates/dashboard/',
  '/components/',
  '/components/card/',
  '/foundations/shape/',
  '/themes/',
  '/principles/',
  '/changelog/',
]

/** Down the page and back, so every live thumbnail near the window has mounted. */
async function open(page: Page, route: string) {
  // The catalogue alone mounts 133 live examples on the way down.
  test.slow()
  await page.goto(route)
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => setTimeout(done, 60))
    }
  })
}

function measure(): string[] {
  const isDrawn = (style: CSSStyleDeclaration) =>
    style.borderTopWidth !== '0px' ||
    // `shadow-none` computes to a list of transparent shadows, not to `none`.
    /rgba?\(/.test(style.boxShadow.replace(/rgba\([^)]*, 0\)/g, '')) ||
    style.backgroundImage !== 'none' ||
    !/^rgba\(.*, 0\)$|transparent/.test(style.backgroundColor)
  const zoomOf = (node: Element) => (node as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ?? 1

  const faults: string[] = []
  const name = (node: Element) => `${node.tagName.toLowerCase()}.${String(node.getAttribute('class')).slice(0, 70)}`
  const corner = (node: Element) => {
    const box = node.getBoundingClientRect()
    const style = getComputedStyle(node)
    const read = (value: string) =>
      Math.min((value.includes('%') ? (parseFloat(value) / 100) * box.width : parseFloat(value) * zoomOf(node)) || 0, box.width / 2, box.height / 2)
    return { box, start: read(style.borderTopLeftRadius), end: read(style.borderTopRightRadius) }
  }

  for (const inner of document.querySelectorAll<HTMLElement>('body *')) {
    const box = inner.getBoundingClientRect()
    if (box.width < 160 || box.height < 72 || !inner.checkVisibility({ opacityProperty: true })) continue
    if (!isDrawn(getComputedStyle(inner))) continue

    let outer = inner.parentElement
    while (outer && outer !== document.body) {
      if (isDrawn(getComputedStyle(outer)) && corner(outer).start > 2) break
      outer = outer.parentElement
    }
    if (!outer || outer === document.body) continue

    const [a, b] = [corner(outer), corner(inner)]
    // Cut to a corner by a box of the same size around it.
    for (let clip = inner.parentElement; clip && clip !== outer; clip = clip.parentElement) {
      const cut = corner(clip)
      if (Math.abs(cut.box.left - b.box.left) > 1 || Math.abs(cut.box.top - b.box.top) > 1) break
      if (getComputedStyle(clip).overflow === 'visible') continue
      b.start = Math.max(b.start, cut.start)
      b.end = Math.max(b.end, cut.end)
    }
    if (b.box.width < a.box.width * 0.6) continue
    for (const side of ['start', 'end'] as const) {
      const gapX = side === 'start' ? b.box.left - a.box.left : a.box.right - b.box.right
      const gapY = b.box.top - a.box.top
      // Unequal gaps are a layout, not a band; past the corner there is no band.
      if (gapX < 2 || Math.abs(gapX - gapY) > 3 || gapX >= a[side]) continue
      const wanted = a[side] - gapX
      if (Math.abs(b[side] - wanted) > 2.5) {
        faults.push(`${name(inner)} is ${b[side].toFixed(1)}, wants ${wanted.toFixed(1)}, in ${name(outer)}`)
        break
      }
    }
  }
  return [...new Set(faults)]
}

for (const route of ROUTES.filter((path) => !path.startsWith('/zh/'))) {
  test(`${route} nests its corners`, async ({ page }) => {
    await open(page, route)
    expect(await page.evaluate(measure)).toEqual([])
  })
}

for (const radius of RADII) {
  for (const route of KINDS) {
    test(`${route} nests its corners at ${radius}`, async ({ page }) => {
      await open(page, route)
      await page.evaluate((value) => document.documentElement.setAttribute('data-radius', value), radius)
      expect(await page.evaluate(measure)).toEqual([])
    })
  }
}
