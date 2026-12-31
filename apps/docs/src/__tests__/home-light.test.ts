import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FOUNDATIONS } from '@/content/foundations'
import { COMPONENTS, GROUPS } from '@/content/registry'
import { sceneFor } from '@/content/scenes'
import { isHomePath } from '@/content/sections'

const read = (path: string) => readFileSync(resolve(__dirname, path), 'utf8')
const SITE = read('../app/globals.css')
const THEMES = read('../../../../packages/design/src/styles/themes.css')

/** Every accent's own hex, light and dark. `ink` follows the page's ink and has no chroma to speak of. */
const ACCENTS = [...THEMES.matchAll(/--clay: (#[0-9a-f]{6})/g)].map((match) => match[1]!)
/** The lightness a step of the light is held at, read from the stylesheet that draws it. */
const lightness = (step: string) =>
  Number(new RegExp(`--light-${step}: oklch\\(from var\\(--accent\\) ([\\d.]+)`).exec(SITE)![1])

const linear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)

/** `turn` is the page's `--hue`, in degrees. */
function chromaAndHue(hex: string, turn: number) {
  const [r, g, b] = [1, 3, 5].map((at) => linear(parseInt(hex.slice(at, at + 2), 16) / 255)) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bee = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const angle = (turn * Math.PI) / 180
  return { a: a * Math.cos(angle) - bee * Math.sin(angle), b: a * Math.sin(angle) + bee * Math.cos(angle) }
}

/** The luminance of an accent's hue and chroma at a given lightness, clipped to sRGB as a screen does. */
function luminanceAt(hex: string, lightnessValue: number, turn = 0) {
  const { a, b } = chromaAndHue(hex, turn)
  const l = (lightnessValue + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightnessValue - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightnessValue - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clip = (value: number) => Math.min(1, Math.max(0, value))
  return (
    0.2126 * clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    0.7152 * clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    0.0722 * clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  )
}

describe('the light on the home page', () => {
  it('finds the accents and the steps it is about to measure', () => {
    expect(ACCENTS.length).toBeGreaterThan(10)
    expect(lightness('mid')).toBeGreaterThan(lightness('deep'))
  })

  // The headline, its summary and the masthead stand between these two steps.
  it.each(ACCENTS)('holds white text at AA over %s', (accent) => {
    for (const step of ['deep', 'mid']) {
      expect(1.05 / (luminanceAt(accent, lightness(step)) + 0.05), step).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(ACCENTS)('holds it on every page that turns the hue of %s', (accent) => {
    const turns = [...GROUPS.map((group) => sceneFor(`/components/${COMPONENTS.find((entry) => entry.group === group)!.slug}/`).hue), ...FOUNDATIONS.map((page) => sceneFor(`/foundations/${page.slug}/`).hue), sceneFor('/changelog/').hue]
    for (const turn of new Set(turns)) {
      expect(1.05 / (luminanceAt(accent, lightness('mid'), turn) + 0.05), `turned ${turn}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('is over the landing page in both languages and nowhere else', () => {
    expect(['/', '/zh', '/zh/'].map(isHomePath)).toEqual([true, true, true])
    expect(['/components/', '/zh/themes/', '/foundations/motion/'].map(isHomePath)).toEqual([false, false, false])
  })
})
