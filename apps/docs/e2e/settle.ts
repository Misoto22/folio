import { expect, type Page } from '@playwright/test'

/**
 * Resolves once the page answers a press.
 *
 * The export draws every button before React has it. The theme button's icon is
 * the one thing drawn only afterwards, since the server cannot know the mode.
 */
export async function ready(page: Page) {
  await expect(page.getByRole('button', { name: /Switch to the (light|dark) theme/ }).locator('svg').first()).toBeVisible()
}

/**
 * Resolves once nothing on the page is still moving.
 *
 * axe reads COMPUTED colour, and `folio-panel-in` opens at `opacity: 0`
 * (`packages/design/src/styles/keyframes.css`). A sweep that starts the instant
 * the tab is clicked therefore measures the panel's text part-way through its
 * fade: `--ink-3-aa` is `#5c5c5c`, axe read `#8f8f8f`, and the contrast failure
 * it reported belongs to a colour that exists for a tenth of a second and is
 * gone by the time anybody reads the page.
 *
 * Waiting on the animations rather than on a duration. A fixed sleep is a
 * slower suite that still flakes the first time a curve gets longer, and it
 * would be waiting for a number rather than for the thing the number describes.
 *
 * Three ways this could hang, and none does. Animations that never end —
 * Spinner, the indeterminate Progress bar, the StatusDot halo, all declared
 * `infinite` — never leave `running`, so an infinite iteration count is left
 * out. So is one driven by scrolling, like the
 * masthead's edge: it ends at a place on the page rather than at a time. And an element with nothing running resolves
 * immediately, which is also the reduced-motion case: the media
 * query at the foot of `keyframes.css` sets `animation: none` on
 * `[data-folio-animated]`, so there is no animation to find and no wait to serve.
 */
export async function settle(page: Page) {
  await page.evaluate(async () => {
    // One frame first, or this asks the wrong question. A CSS animation does
    // not exist until the style recalculation that follows the commit that
    // mounted it, so `getAnimations()` called in the same turn as the click
    // returns an empty list and resolves instantly — leaving axe measuring the
    // very fade this is here to wait out. It only bites under load, which is
    // the worst way to find it: three different pages failed once each across
    // four full-suite runs and passed alone every time.
    await new Promise(requestAnimationFrame)

    const running = document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
      .filter((animation) => animation.timeline === document.timeline)

    // Asked frame by frame rather than awaited through `finished`. That promise
    // never settles for an animation inside skipped `content-visibility` content,
    // such as a checkbox's tick far below the fold, though its `playState` does
    // reach `finished`. A cancelled one reads `idle`, which is settled too.
    while (running.some((animation) => animation.playState === 'running')) {
      await new Promise(requestAnimationFrame)
    }
  })
}
