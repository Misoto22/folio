import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * A token that does not exist fails without a word: the declaration is dropped,
 * so a fill turns black and a heading falls back to the size of its paragraph.
 * Two of those were on the site, one of them a page of black photographs.
 */
const DOCS = resolve(__dirname, '..')
const PACKAGE = resolve(__dirname, '../../../../packages/design/src')

/** Set by a library at run time, so no stylesheet here declares them. */
const RUNTIME = /^--(radix|shiki|motion)-/

function sources(folder: string, extension: RegExp): string[] {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => extension.test(file) && !/(^|\/)(generated|__tests__)\/|\.test\./.test(file))
    .map((file) => join(folder, file))
}

describe('token names', () => {
  it('are all declared somewhere', () => {
    const declared = new Set<string>()
    for (const file of [...sources(DOCS, /\.(css|tsx?)$/), ...sources(PACKAGE, /\.(css|tsx?)$/)]) {
      // `--name:` in a stylesheet, `'--name'` in a style object.
      for (const [, name] of readFileSync(file, 'utf8').matchAll(/(--[\w-]+)\s*:/g)) {
        declared.add(name!)
      }
      for (const [, name] of readFileSync(file, 'utf8').matchAll(/['"`](--[\w-]+)/g)) declared.add(name!)
    }

    const missing = sources(DOCS, /\.(css|tsx)$/).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/var\((--[\w-]+)\)|-\((--[\w-]+)\)/g)]
        .map((match) => (match[1] ?? match[2])!)
        .filter((name) => !declared.has(name) && !RUNTIME.test(name))
        .map((name) => `${file.slice(DOCS.length + 1)}: ${name}`),
    )
    expect(missing).toEqual([])
  })
})
