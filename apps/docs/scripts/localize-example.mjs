/**
 * An example in another language, made from the example itself.
 *
 * A page in Chinese showed English products: every form, table and card on it was
 * a picture of somebody else's software. The copy is swapped in the SOURCE and
 * not at runtime, so the picture and the code under it stay one file, as they are
 * in English, and nothing about translation appears in the code a reader copies.
 *
 * Only whole pieces of copy are replaced: a quoted string, a run of JSX text, or
 * the words between two values. A phrase the source no longer has is an error
 * rather than a phrase left in English.
 */

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** One phrase as it can appear in source: wrapped at any space, bounded by a delimiter. */
function pattern(phrase) {
  const body = phrase.trim().split(/\s+/).map(escape).join('\\s+')
  // An apostrophe inside a word ends nothing.
  return new RegExp(`(?<=["'\`>}]\\s*)${body}(?=\\s*(?:["\`<{$]|'(?!\\w)))`, 'g')
}

/**
 * The same word as the bare key of an object. A chart finds a series' colour by
 * the name the data calls it, so renaming one and not the other loses the colour.
 */
const key = (phrase) => (/^[A-Z]\w*$/.test(phrase) ? new RegExp(`(?<=[{,]\\s*)${phrase}(?=:\\s)`, 'g') : /(?!)/g)

/** The example with its copy swapped. `where` names it in an error. */
export function localizeExample(source, phrases, where) {
  // Longest first, so a phrase inside another does not take a bite out of it.
  const ordered = Object.entries(phrases).sort(([a], [b]) => b.length - a.length)
  return ordered.reduce((text, [phrase, translation]) => {
    const found = pattern(phrase)
    if (!found.test(text)) {
      throw new Error(`${where}: "${phrase}" is not in the example any more. Update its zh.json.`)
    }
    return text.replace(pattern(phrase), () => translation).replace(key(phrase), () => `'${translation}'`)
  }, source)
}

/**
 * The phrases of a shared list that this example uses. `Cancel` and `Settings`
 * are in dozens of examples, and are translated once for all of them.
 */
export function phrasesIn(source, shared) {
  return Object.fromEntries(Object.entries(shared).filter(([phrase]) => pattern(phrase).test(source)))
}

/** The same module one directory further from what it imports. */
export function rebaseImports(source, dir) {
  return source
    .replace(/from '\.\.\//g, "from '../../")
    .replace(/from '\.\//g, `from '../../../examples/${dir}/`)
}
