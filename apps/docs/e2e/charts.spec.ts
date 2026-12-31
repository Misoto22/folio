import { expect, test } from '@playwright/test'

/**
 * An axis is written in the theme's ink.
 *
 * Recharts paints its ticks `#666` unless told otherwise, and the rule that told
 * it otherwise named a class it had stopped using. On white nobody could tell;
 * in the dark the numbers were 3:1. Axe does not read text inside an SVG, so
 * nothing else here would have said so.
 */
for (const slug of ['line-chart', 'bar-chart', 'box-plot', 'waterfall-chart']) {
  test(`${slug}: the axis takes its colour from the theme in the dark`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('folio-mode', 'dark'))
    await page.goto(`/components/${slug}/`)
    const tick = page.locator('.recharts-cartesian-axis-tick-value').first()
    await expect(tick).toBeAttached()
    const [painted, themed] = await tick.evaluate((element) => {
      const probe = document.createElement('span')
      probe.style.color = 'var(--chart-axis)'
      element.closest('[data-slot="chart"]')!.append(probe)
      const colour = getComputedStyle(probe).color
      probe.remove()
      return [getComputedStyle(element).fill, colour]
    })
    expect(painted).toBe(themed)
  })
}

// Reduced motion on purpose: a chart that animates redraws itself a few times, and
// used to come right by accident on the way.
test('box plot: the value axis counts in round numbers, clear of its unit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/components/box-plot/')
  const plot = page.locator('[data-example]').first()
  const ticks = plot.locator('.recharts-yAxis-tick-labels .recharts-cartesian-axis-tick-value')
  await expect(ticks.first()).toBeAttached()
  for (const text of await ticks.allTextContents()) expect(text).toMatch(/^[\d,]+0$/)

  // Drawn at the size of its frame: a chart can measure right and show nothing.
  const [drawing, frame] = [plot.locator('.recharts-wrapper > .recharts-surface'), plot.locator('[data-slot="chart"]')]
  const [drawn, room] = [(await drawing.boundingBox())!, (await frame.boundingBox())!]
  expect(Math.abs(drawn.width - room.width)).toBeLessThan(2)
  expect(Math.abs(drawn.height - room.height)).toBeLessThan(2)

  const unit = (await plot.getByText('ms', { exact: true }).first().boundingBox())!
  for (const tick of await ticks.all()) {
    // A pixel of slack: text boxes land on fractions, and the page's own offset moves them.
    expect((await tick.boundingBox())!.x).toBeGreaterThanOrEqual(unit.x + unit.width - 1)
  }
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('funnel: every stage name fits inside the plot', async ({ page }) => {
    await page.goto('/components/funnel-chart/')
    const plot = page.locator('[data-slot="chart"]').first()
    const names = plot.locator('.recharts-label-list text')
    await expect(names.first()).toBeAttached()
    const box = (await plot.boundingBox())!
    for (const name of await names.all()) {
      const text = (await name.boundingBox())!
      expect(text.x + text.width).toBeLessThanOrEqual(box.x + box.width)
    }
  })

  test('treemap: a name is printed only where it fits', async ({ page }) => {
    await page.goto('/components/treemap-chart/')
    const plot = page.locator('[data-slot="chart"]').first()
    await expect(plot.locator('text').first()).toBeAttached()
    const over = await plot.locator('text').evaluateAll((texts) =>
      texts
        .filter((text) => {
          const tile = text.parentElement!.querySelector('rect')
          return tile && text.getBoundingClientRect().right > tile.getBoundingClientRect().right
        })
        .map((text) => text.textContent),
    )
    expect(over).toEqual([])
  })
})

test('histogram: the unit has a line of its own under the numbers', async ({ page }) => {
  await page.goto('/components/histogram/')
  const plot = page.locator('[data-slot="chart"]').first()
  const ticks = plot.locator('.recharts-xAxis-tick-labels .recharts-cartesian-axis-tick-value')
  await expect(ticks.first()).toBeAttached()
  const unit = (await plot.getByText('ms', { exact: true }).first().boundingBox())!
  const box = (await plot.boundingBox())!
  expect(unit.y + unit.height).toBeLessThanOrEqual(box.y + box.height + 1.5)
  for (const tick of await ticks.all()) {
    const number = (await tick.boundingBox())!
    expect(number.y + number.height).toBeLessThanOrEqual(unit.y + 2)
  }
})

test('bar chart: a printed value is not cut off by the top of the plot', async ({ page }) => {
  await page.goto('/components/bar-chart/')
  const plot = page.locator('[data-example^="BarChart/08"] [data-slot="chart"]').first()
  const values = plot.locator('.recharts-label-list text')
  await expect(values.first()).toBeAttached()
  const box = (await plot.locator('svg').first().boundingBox())!
  for (const value of await values.all()) {
    expect((await value.boundingBox())!.y).toBeGreaterThanOrEqual(box.y)
  }
})
