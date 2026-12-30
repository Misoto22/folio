/**
 * Brand colour mirrors for surfaces that cannot read CSS custom properties —
 * OpenGraph/Satori cards, build-time scripts, `theme-color` in a web manifest,
 * a canvas.
 *
 * The RUNTIME theme lives in `styles/tokens.css` (`:root` + `[data-mode="dark"]`)
 * and that is the single place to recolour the system. These literals mirror
 * specific tokens; `brand.test.ts` parses the CSS and fails if the two drift,
 * so this file cannot quietly fall behind the thing it mirrors.
 */
export const BRAND = {
  /** = light --paper. The page ground. */
  paper: '#f7f7f8',
  /** = dark --paper. The dark viewport's `theme-color`. */
  paperDark: '#0c0c0e',
  /** = light --paper-2. One step off the ground. */
  paperElevated: '#f0f0f2',
  /** = light --ink. The mark. */
  ink: '#18181b',
  /** = dark --ink. */
  inkDark: '#f6f6f8',
  /** = light --ink-2. Body copy that is not the mark. */
  body: '#3f3f47',
  /** = light --ink-3-aa. The lightest text step that still clears AA on paper. */
  muted: '#5e5e68',
  /** = light --stone. The fill under a skeleton, a bar, a quiet plate. */
  stone: '#ebebee',
  /** = light --rule. Hairline. */
  rule: '#e7e7eb',
  /** = light --rule-2. Edge. */
  ruleStrong: '#d5d5db',
  /** = --feature-surface. The one reversed plate. */
  feature: '#27272a',
  /** = --on-dark. Type over a photograph — a dark ground in BOTH themes. */
  onDark: '#fbfbfa',
  /** Byline weight over a photograph. */
  onDarkMuted: 'rgba(251,251,250,0.82)',
  /** = --photo-scrim, as an "r, g, b" tuple for a gradient. */
  scrimRgb: '24, 24, 27',
  /** = light --clay. The accent a button and a selection are filled with. */
  accent: '#2f56f5',
  /** = light --ok / --warn / --danger. Bound to state, never to brand. */
  success: '#0c6a42',
  warning: '#7a4f00',
  danger: '#c92438',
} as const

export type BrandColor = keyof typeof BRAND
