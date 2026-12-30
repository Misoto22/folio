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

export function composeHeroui({ layers, bridge }) {
  const tokens = layers.map((css) => answerToHeroui(css.replace(COMMENT, '').replace(OWNED, ''))).join('\n')
  const [head, values] = bridge.split('/* @tokens */')
  if (values === undefined) throw new Error('heroui.css has lost its /* @tokens */ mark')
  return `${head}@layer folio {\n${tokens.replace(/\n\s*\n+/g, '\n')}\n${answerToHeroui(values)}\n}\n`
}
