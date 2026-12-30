#!/usr/bin/env node
/**
 * Emits one `.d.ts` beside each compiled module in `dist/`.
 *
 * `tsc` does this in one pass over the program. tsup's own declaration step
 * bundled every entry through a WASM build of rollup, which cost more heap with
 * each file: it needed 12 GB at 160 entries and ran out at 180, on runners that
 * have 16. The JavaScript is already emitted 1:1 (`bundle: false`), so there was
 * nothing for a declaration bundler to bundle.
 *
 * `tsc` keeps relative specifiers as they are written in the source, without an
 * extension. A consumer resolving as Node ESM needs one, so each is rewritten to
 * the file it resolves to; a specifier that resolves to nothing fails the build.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')

const { status } = spawnSync('tsc', ['-p', 'tsconfig.build.json'], { cwd: ROOT, stdio: 'inherit' })
if (status !== 0) process.exit(status ?? 1)

/** The specifier of `from '…'`, `import '…'` and `import('…')`, when relative. */
const RELATIVE = /(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}(?:\/[^'"]*)?)\2/g

const declarations = readdirSync(DIST, { recursive: true, encoding: 'utf8' }).filter((path) =>
  path.endsWith('.d.ts'),
)

for (const path of declarations) {
  const file = join(DIST, path)
  const source = readFileSync(file, 'utf8')
  const output = source.replace(RELATIVE, (match, lead, quote, specifier) => {
    if (specifier.endsWith('.js')) return match
    const target = join(dirname(file), specifier)
    const suffix = ['.js', '/index.js'].find((end) => existsSync(`${target}${end.replace(/\.js$/, '.d.ts')}`))
    if (!suffix) {
      console.error(`emit-types: ${relative(ROOT, file)} imports ${specifier}, which has no declaration`)
      process.exit(1)
    }
    return `${lead}${quote}${specifier}${suffix}${quote}`
  })
  if (output !== source) writeFileSync(file, output)
}

console.log(`emit-types: ${declarations.length} declarations → dist/`)
