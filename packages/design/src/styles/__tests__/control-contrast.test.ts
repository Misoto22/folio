import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const HERE = dirname(fileURLToPath(import.meta.url))
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const CSS = strip(readFileSync(join(HERE, '..', 'tokens.css'), 'utf8')) +
  strip(readFileSync(join(HERE, '..', 'themes.css'), 'utf8'))

/** Declarations of every rule whose selector list names `selector`, in order. */
function declaredBy(selector: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const [, selectors, body] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors!.split(',').some((one) => one.trim() === selector)) continue
    for (const [, name, value] of body!.matchAll(/--([\w-]+):\s*([^;]+);/g))
      // The solid fallbacks say `!important`, and are not what a theme looks like.
      if (!value!.includes('!important')) out.set(name!, value!.trim())
  }
  return out
}

type Colour = [number, number, number, number]

function parse(value: string): Colour {
  const hex = value.match(/^#([\da-f]{6})$/i)?.[1]
  if (hex) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(1) as Colour
  const rgba = value.match(/^rgba\(([^)]+)\)$/)?.[1]
  if (rgba) return rgba.split(',').map(Number) as Colour
  throw new Error(`cannot read the colour ${value}`)
}

const over = ([r, g, b, a]: Colour, ground: Colour): Colour =>
  [r, g, b].map((c, i) => c * a + ground[i]! * (1 - a)).concat(1) as Colour

function luminance(colour: Colour): number {
  const [r, g, b] = colour.slice(0, 3).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: Colour, b: Colour): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

const SURFACES = ['soft', 'paper', 'warm', 'cool', 'linen', 'glass']

/** What a surface resolves to on one ground, over the root's own values. */
function tokens(mode: 'light' | 'dark', surface: string): Map<string, string> {
  const root = declaredBy(mode === 'light' ? ':root' : "[data-mode='dark']")
  const own = declaredBy(
    mode === 'light' ? `[data-surface='${surface}']` : `[data-mode='dark'][data-surface='${surface}']`,
  )
  return new Map([...root, ...own])
}

/**
 * The defect this holds shut was invisible in the token file. A checkbox, a
 * radio and a field all drew their edge with `--rule-2`, and quiet rules took
 * that to 1.17:1 on linen — so an unchecked box was not faint, it was missing.
 */
describe.each(['light', 'dark'] as const)('control contrast, %s', (mode) => {
  it.each(SURFACES)('%s: a control edge clears 3:1 on every ground it sits on', (surface) => {
    const theme = tokens(mode, surface)
    const edge = parse(theme.get('control-edge')!)
    for (const name of ['paper', 'paper-2', 'stone', 'raised']) {
      const ground = parse(theme.get(name)!)
      expect(contrast(over(edge, ground), ground), `--control-edge on --${name}`).toBeGreaterThanOrEqual(3)
    }
  })

  it.each(SURFACES)('%s: text on a control fill clears 4.5:1, hovered too', (surface) => {
    const theme = tokens(mode, surface)
    for (const fill of ['control-fill', 'control-fill-hover']) {
      for (const name of ['paper', 'paper-2', 'raised']) {
        const ground = over(parse(theme.get(fill)!), parse(theme.get(name)!))
        for (const text of ['ink', 'ink-2']) {
          expect(contrast(parse(theme.get(text)!), ground), `--${text} on --${fill} over --${name}`)
            .toBeGreaterThanOrEqual(4.5)
        }
      }
    }
  })
})

it('keeps control edges out of reach of the rules axis', () => {
  for (const value of ['hairline', 'firm', 'quiet']) {
    const moved = [...declaredBy(`[data-rules='${value}']`).keys()]
    // `hairline` shares the root's own block, which restates everything.
    if (value !== 'hairline') expect(moved).not.toContain('control-edge')
  }
})

/** Every accent, as the fill under a button's label and as text on the page and on its own wash. */
const ACCENTS = ['blue', 'clay', 'forest', 'cobalt', 'plum', 'moss', 'ember']

describe.each(['light', 'dark'] as const)('accent contrast, %s', (mode) => {
  it.each(ACCENTS)('%s carries its label and reads as text on every surface', (accent) => {
    const own = declaredBy(
      mode === 'light' ? `[data-accent='${accent}']` : `[data-mode='dark'][data-accent='${accent}']`,
    )
    const mark = parse(own.get('clay')!)
    const text = parse(own.get('clay-ink')!)
    for (const surface of SURFACES) {
      const theme = tokens(mode, surface)
      const label = accent === 'blue' ? parse('#ffffff') : parse(theme.get('paper')!)
      expect(contrast(label, mark), `label on the fill, ${surface}`).toBeGreaterThanOrEqual(4.5)
      for (const name of ['paper', 'raised']) {
        const ground = parse(theme.get(name)!)
        expect(contrast(mark, ground), `mark on --${name}, ${surface}`).toBeGreaterThanOrEqual(3)
        const wash = over(parse(own.get('red-soft')!), ground)
        expect(contrast(text, ground), `text on --${name}, ${surface}`).toBeGreaterThanOrEqual(4.5)
        expect(contrast(text, wash), `text on the wash over --${name}, ${surface}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

describe.each(['light', 'dark'] as const)('text on the default surface, %s', (mode) => {
  it.each(['ink', 'ink-2', 'ink-3-aa', 'ok', 'warn', 'danger'])('--%s clears 4.5:1', (name) => {
    const theme = tokens(mode, 'soft')
    for (const ground of ['paper', 'paper-2', 'raised'])
      expect(contrast(parse(theme.get(name)!), parse(theme.get(ground)!)), `on --${ground}`)
        .toBeGreaterThanOrEqual(4.5)
  })
})

/**
 * Each accent names its own text colour in `[data-accent]`. The dark token block
 * is a two-part selector, so declaring that colour there too won over every
 * accent: in dark, the ink accent's button was white on near-white.
 */
it('the dark ground leaves the text on an accent to the accent', () => {
  expect(declaredBy("[data-mode='dark']").has('on-red')).toBe(false)
})

/**
 * Glass takes some of its colour from whatever is behind it, so its text has to
 * hold over the page and over the strongest colour a page has, an accent fill.
 */
describe.each(['light', 'dark'] as const)('text on glass, %s', (mode) => {
  it.each(['panel-bg', 'panel-bg-thick'])('--%s carries every text colour', (name) => {
    const theme = tokens(mode, 'soft')
    const mix = theme.get(name)!.match(/^color-mix\(in srgb, (.+) (\d+)%, transparent\)$/)!
    const solid = parse(mix[1] === 'var(--raised)' ? theme.get('raised')! : mix[1]!)
    const glass: Colour = [solid[0], solid[1], solid[2], Number(mix[2]) / 100]
    const accent = declaredBy(mode === 'light' ? "[data-accent='blue']" : "[data-mode='dark'][data-accent='blue']")
    const grounds = { paper: theme.get('paper')!, stone: theme.get('stone')!, accent: accent.get('clay')! }
    for (const [behind, ground] of Object.entries(grounds)) {
      for (const text of ['ink', 'ink-2', 'ink-3-aa'])
        expect(contrast(parse(theme.get(text)!), over(glass, parse(ground))), `--${text} over ${behind}`)
          .toBeGreaterThanOrEqual(4.5)
    }
  })
})

it('turns every panel solid for a reader who asked for less transparency', () => {
  const block = CSS.match(/@media \(prefers-reduced-transparency: reduce\) \{([\s\S]*?)\n\}/)![1]!
  for (const name of ['panel-bg', 'panel-bg-thick'])
    expect(block).toContain(`--${name}: var(--raised) !important`)
  expect(block).toContain('--panel-filter: none !important')
})
