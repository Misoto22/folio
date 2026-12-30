/**
 * Builds `dist/heroui.css`: this package's tokens, for an app whose page
 * already belongs to HeroUI.
 *
 * Loading `tokens.css` there breaks the app, in two ways. The two systems
 * declare the same custom properties on `:root` (`--background`, `--accent`,
 * `--radius`…), so whichever comes last recolours the other. And HeroUI says
 * dark with `.dark` or `data-theme`, where this package says `data-mode`.
 *
 * So the names HeroUI owns are taken out, which makes this package's components
 * read the app's own; `src/styles/heroui.css` points what is left at them; and
 * every mode selector also answers to HeroUI's two.
 *
 * `src/styles/look-capsule.css` goes in last. It draws the components the way
 * HeroUI draws its own, and answers only to `data-look="capsule"`.
 */

/** Custom properties HeroUI's theme declares and this package reads or declares as well. */
export const HEROUI_OWNED = [
  '--accent',
  '--accent-foreground',
  '--accent-hover',
  '--background',
  '--danger',
  '--danger-soft',
  '--disabled-opacity',
  '--ease-out-expo',
  '--focus',
  '--font-sans',
  '--foreground',
  '--overlay',
  '--radius',
  '--segment',
  '--success',
  '--warning',
]

const COMMENT = /\/\*[\s\S]*?\*\//g
const OWNED = new RegExp(`(?<![\\w-])(?:${HEROUI_OWNED.join('|')})\\s*:[^;}]*;?`, 'g')

/** `[data-mode='dark']`, and the two ways HeroUI spells it, at the same specificity. */
const answerToHeroui = (css) =>
  css.replace(/\[data-mode='(light|dark)'\]/g, (own, mode) => `:is(${own}, .${mode}, [data-theme='${mode}'])`)

/**
 * The named animations, without the rule that stops everything else.
 *
 * The standalone stylesheet cancels motion for `*` when a reader asks for less.
 * In somebody else's app that reached 872 elements it does not own, so here only
 * this package's animations stop, and its transitions stop with their durations.
 */
const REDUCED = /@media \(prefers-reduced-motion: reduce\) \{\s*\*,[\s\S]*?\n\}\n/
const OWN_REDUCED = `@media (prefers-reduced-motion: reduce) {
  [data-folio-animated] {
    animation: none !important;
  }
  :root,
  [data-motion] {
    --press: 0.01ms;
    --fast: 0.01ms;
    --exit: 0.01ms;
    --mid: 0.01ms;
    --slow: 0.01ms;
    --settle: 0.01ms;
  }
}
`

export function composeHeroui({ layers, keyframes, bridge, look }) {
  if (!REDUCED.test(keyframes)) throw new Error('keyframes.css has lost its reduced-motion rule')
  const motion = keyframes.replace(REDUCED, '').replace(COMMENT, '').replace(/\n\s*\n+/g, '\n').replace('@layer base', '@layer folio')

  const tokens = layers.map((css) => answerToHeroui(css.replace(COMMENT, '').replace(OWNED, ''))).join('\n')
  const [head, values] = bridge.split('/* @tokens */')
  if (values === undefined) throw new Error('heroui.css has lost its /* @tokens */ mark')
  return `${head}@layer folio {\n${tokens.replace(/\n\s*\n+/g, '\n')}\n${answerToHeroui(values)}\n${answerToHeroui(look.replace(COMMENT, '').replace(/\n\s*\n+/g, '\n'))}\n${OWN_REDUCED}}\n${motion}`
}
