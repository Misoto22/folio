import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const STYLES = join(dirname(fileURLToPath(import.meta.url)), '..')
const LOOK = readFileSync(join(STYLES, 'look-capsule.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const declared = [...new Set([...LOOK.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(([, name]) => name!))]

const sources = (dir: string): string =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.(tsx?|css)$/.test(entry.name) && !entry.name.includes('.test.'))
    .map((entry) => readFileSync(join(entry.parentPath, entry.name), 'utf8'))
    .join('\n')

describe('the capsule look', () => {
  it('writes no rule that reaches a page without the attribute', () => {
    const selectors = [...LOOK.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)].map(([, selector]) => selector!.trim())
    expect(selectors.length).toBeGreaterThan(5)
    // Split on the commas between selectors, and not on those inside `:is()`.
    const loose = selectors
      .flatMap((selector) => selector.split(/,(?![^(]*\))/))
      .filter((one) => !one.trim().startsWith("[data-look='capsule']"))
    expect(loose).toEqual([])
  })

  it('sets no value that nothing reads', () => {
    const everything = sources(join(STYLES, '..'))
    const unread = declared.filter((name) => !new RegExp(`(?:var\\(|\\(|:)${name}(?![\\w-])(?!\\s*:)`).test(everything))
    expect(unread).toEqual([])
  })

  it('gives every measure it takes from a component a place to fall back to', () => {
    // Without the attribute a name has to come from the token layer or carry
    // the component's own value beside it.
    const tokens = ['tokens.css', 'semantic.css', 'themes.css', 'heroui.css'].map((file) => readFileSync(join(STYLES, file), 'utf8')).join('\n')
    const components = ['components', 'lib'].map((dir) => sources(join(STYLES, '..', dir))).join('\n')
    // These are meant to be empty: each hands a second name on to a fallback.
    const handedOn = /\[--(?:press-own|pop-from|thumb-r):var\([^)]*\)\]/g
    const bare = declared.filter(
      (name) =>
        !new RegExp(`${name}\\s*:`).test(tokens) &&
        new RegExp(`(?:var\\(|[-\\w]\\(|:)${name}\\)`).test(components.replace(handedOn, '')),
    )
    expect(bare).toEqual([])
  })
})
