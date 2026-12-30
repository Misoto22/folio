import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { formatHex, interpolate, parse, wcagContrast } from 'culori'
import { describe, expect, it } from 'vitest'
// @ts-expect-error — a build script, with no declaration file of its own.
import { HEROUI_OWNED, composeHeroui } from '../../scripts/heroui-css.mjs'

const style = (name: string) => readFileSync(resolve(__dirname, '../styles', name), 'utf8')
const css: string = composeHeroui({
  layers: ['tokens.css', 'semantic.css', 'themes.css'].map(style),
  bridge: style('heroui.css'),
})
const layer = css.slice(css.indexOf('@layer folio'))

describe('heroui.css', () => {
  it.each(HEROUI_OWNED as string[])('leaves %s to the app', (name) => {
    expect(layer).not.toMatch(new RegExp(`(?<![\\w-])${name}\\s*:`))
  })

  it('answers to every way HeroUI says dark', () => {
    expect(layer).toContain(":is([data-mode='dark'], .dark, [data-theme='dark'])")
    expect(layer.replace(/:is\(\[data-mode='(?:light|dark)'\], [^)]*\)/g, '')).not.toContain('[data-mode=')
  })

  it('declares nothing outside its layer that an app could inherit', () => {
    expect(css.slice(0, css.indexOf('@layer folio'))).not.toMatch(/:root|\bhtml\b|\bbody\b/)
  })

  it('points no name at itself', () => {
    for (const [, name, value] of layer.matchAll(/(--[\w-]+)\s*:([^;}]*)/g)) {
      expect(value!.includes(`var(${name})`) || value!.includes(`var(${name},`), name).toBe(false)
    }
  })

  // HeroUI 3.2.9's default theme, the values the mixes in the bridge were set against.
  const APPS = {
    light: { background: 'oklch(0.9702 0 0)', foreground: 'oklch(0.2103 0.0059 285.89)', warning: 'oklch(0.7819 0.1585 72.33)' },
    dark: { background: 'oklch(0.12 0.005 285.82)', foreground: 'oklch(0.9911 0 0)', warning: 'oklch(0.8203 0.1388 76.34)' },
  }
  const SHARED = { success: 'oklch(0.7329 0.1935 150.81)', danger: 'oklch(0.6532 0.2328 25.74)' }

  it.each(Object.keys(APPS) as (keyof typeof APPS)[])('keeps status words at AA on the %s page', (mode) => {
    const app: Record<string, string> = { ...SHARED, ...APPS[mode] }
    for (const token of ['--ok', '--warn', '--danger-ink']) {
      const mix = new RegExp(`${token}: color-mix\\(in oklab, var\\(--(\\w+)\\) (\\d+)%, var\\(--foreground\\)\\)`).exec(layer)!
      const colour = formatHex(interpolate([app.foreground!, app[mix[1]!]!], 'oklab')(Number(mix[2]) / 100))
      expect(wcagContrast(colour, parse(app.background!)!), token).toBeGreaterThanOrEqual(4.5)
    }
  })
})
