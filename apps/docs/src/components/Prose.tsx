import { cn } from '@misoto22/folio'

/**
 * What reads as code: anything in backticks, and the names this site's prose
 * drops bare. A token, a theme attribute and an import path are the same words
 * wherever they appear, so nobody has to remember to quote them.
 */
const PIECES = /(`[^`]+`|\*\*[^*]+\*\*|--[a-z][\w-]*\w|data-[a-z][a-z-]*[a-z](?:="[\w-]+")?|@misoto22\/folio(?:\/[\w./-]*\w)?)/

/** One run of prose, with its code and its bold drawn. */
export function RichText({ text }: { text: string }) {
  return text.split(PIECES).map((part, index) => {
    if (index % 2 === 0) return part.replace(/\n/g, ' ')
    if (part.startsWith('**'))
      return (
        <strong key={index} className="font-medium text-(--ink)">
          {part.slice(2, -2)}
        </strong>
      )
    return (
      <code key={index} className="rounded-(--radius-xs) bg-(--control-fill) px-1 py-0.5 font-mono text-[0.875em] text-(--ink) [box-decoration-break:clone]">
        {part.replace(/^`|`$/g, '')}
      </code>
    )
  })
}

export interface ProseProps {
  /** Plain text with blank-line paragraphs, `backticks` and **bold**. */
  text: string
  small?: boolean
  className?: string
}

/**
 * The two pieces of Markdown this site's prose actually uses.
 *
 * A full Markdown pipeline would be a dependency, a sanitiser and a build step
 * for backticks and blank lines. Anything richer than that belongs in a
 * component, not in a doc comment or a changelog bullet — and keeping the
 * renderer this small is what stops someone reaching for a table in one.
 *
 * Shared by the component pages (JSDoc) and the changelog (CHANGELOG.md), so
 * both read the same way.
 */
export function Prose({ text, small = false, className }: ProseProps) {
  return (
    <div
      className={cn(
        'flex max-w-(--w-reading) flex-col gap-3',
        small ? 'text-meta' : 'text-body',
        className,
      )}
    >
      {text.split(/\n\s*\n/).map((paragraph, index) => (
        <p key={index} className="m-0 leading-relaxed text-(--ink-2)">
          <RichText text={paragraph} />
        </p>
      ))}
    </div>
  )
}

export default Prose
