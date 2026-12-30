import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Tailwind 4 writes `translate-*`, `scale-*` and `rotate-*` to the CSS
 * properties of the same names, not to `transform`. A hand-written
 * `transition-[transform,…]` beside one of them compiles, reads correctly and
 * animates nothing: the switch's thumb jumped for that reason, and no other
 * test could see it because the end state was right.
 */
const COMPONENTS = join(import.meta.dirname, '../components')

const SOURCES = readdirSync(COMPONENTS, { recursive: true, encoding: 'utf8' }).filter(
  (file) => file.endsWith('.tsx') && !file.includes('.test.'),
)

/** The properties one hand-written transition names, and the ones its element moves. */
function findUnanimated(source: string): string[] {
  const found: string[] = []
  // One element's classes: a className attribute up to the brace or quote that ends it.
  for (const [classes] of source.matchAll(/className=(?:"[^"]*"|\{cn\([\s\S]*?\)\})/g)) {
    const listed = classes.match(/transition-\[([^\]]+)\]/)?.[1]?.split(',')
    if (!listed) continue
    for (const property of ['translate', 'scale', 'rotate']) {
      // Behind a variant, so it changes with a state; a plain one only places,
      // and neither does a direction or a pseudo-element.
      const moves = new RegExp(`(?<!rtl|ltr|before|after):-?${property}-(?:[xyz]-)?[\\w[(]`).test(
        classes.replace(/transition-\[[^\]]+\]/g, ''),
      )
      if (moves && !listed.includes(property)) found.push(`${property}: ${listed.join(',')}`)
    }
  }
  return found
}

describe('a hand-written transition names the property that moves', () => {
  it('catches a translate the transition leaves out', () => {
    expect(findUnanimated(`className="on:translate-x-4 transition-[transform,width]"`)).toHaveLength(1)
    expect(findUnanimated(`className="on:translate-x-4 transition-[translate,width]"`)).toEqual([])
  })

  it.each(SOURCES)('%s', (file) => {
    expect(findUnanimated(readFileSync(join(COMPONENTS, file), 'utf8'))).toEqual([])
  })
})
