import { TBody, TD, TH, THead, TR, Table } from '@misoto22/folio'
import { Fold } from '@/components/Fold'
import type { Locale } from '@/i18n/locales'
import { getMessages } from '@/i18n/messages'

export interface TokenRow {
  name: string
  value: string
  comment?: string
  category: string
}

/** Values that can be drawn as a chip rather than only printed. */
function swatchFor(value: string, category: string): string | undefined {
  // A duration is a reference too, and there is nothing to paint with it.
  if (category === 'motion') return undefined
  if (/^(#|rgba?\(|color-mix|oklch)/.test(value)) return value
  // A token whose value is another token still resolves to a colour at runtime,
  // so the chip is drawn from the reference rather than being skipped.
  const reference = value.match(/^var\((--[\w-]+)\)$/)
  return reference ? `var(${reference[1]})` : undefined
}

export interface TokenTableProps {
  /**
   * The heading's `id`, so the contents rail has something to link to.
   *
   * Derived from the category key by the caller rather than slugged from the
   * title here: the title is translated, and an anchor that changes with the
   * page's language is an anchor that breaks every link written against it.
   */
  id?: string
  title: string
  note?: string
  rows: TokenRow[]
  /** The same tokens under `[data-mode='dark']`, keyed by name. */
  dark?: Map<string, string>
  locale?: Locale
}

/**
 * One category of tokens, read out of the package's CSS at build time.
 *
 * The swatch is painted with the token itself — `background: var(--paper)`, not
 * a hex copied into this file — so a chip cannot show a colour the system no
 * longer has. It also means the whole table re-paints when the theme flips,
 * which is the fastest way to see what a token actually does.
 */
export function TokenTable({ id, title, note, rows, dark, locale = 'en' }: TokenTableProps) {
  const t = getMessages(locale)
  if (rows.length === 0) return null

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        {/* h2: this sits directly under the page title, and a heading order
            that jumps a level is a jump a screen reader has to explain to
            itself. */}
        <h2
          id={id}
          className="m-0 scroll-mt-(--scroll-offset) font-heading text-[length:var(--fs-item)] font-normal text-(--ink)"
        >
          {title}
        </h2>
        {note && (
          <p className="m-0 max-w-(--measure-record) text-meta leading-relaxed text-(--ink-3-aa)">
            {note}
          </p>
        )}
      </div>

      <Swatches rows={rows} />

      <Table caption={`${title} tokens`}>
        <THead>
          <TR>
            {/* Named, not empty: a column header with no text is announced as
                nothing at all, once per row. */}
              <TH className="w-10">
                <span className="sr-only">{t.table.swatch}</span>
              </TH>
            <TH>{t.table.token}</TH>
            <TH>{t.table.value}</TH>
            {dark && <TH>{t.table.dark}</TH>}
            <TH>{t.table.notes}</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((row) => {
            const swatch = swatchFor(row.value, row.category)
            const darkValue = dark?.get(row.name)
            return (
              <TR key={row.name}>
                <TD className="align-top">
                  {swatch ? (
                    <span
                      aria-hidden
                      className="mt-0.5 block size-5 rounded-(--radius-sm) border border-(--rule-2)"
                      style={{ background: swatch }}
                    />
                  ) : null}
                </TD>
                <TD className="whitespace-nowrap align-top">
                  <code className="font-mono text-xs text-(--ink)">--{row.name}</code>
                </TD>
                <TD className="align-top">
                  {/* A spring is forty numbers long; three lines of it say what it is. */}
                  <code title={row.value} className="line-clamp-3 min-w-32 font-mono text-xs text-(--ink-2)">{row.value}</code>
                </TD>
                {dark && (
                  <TD className="align-top">
                    {darkValue ? (
                      <code className="font-mono text-xs text-(--ink-2)">{darkValue}</code>
                    ) : (
                      <span className="mono-meta text-(--ink-3-aa)">{t.table.same}</span>
                    )}
                  </TD>
                )}
                <TD className="min-w-56 max-w-(--measure-record) align-top text-meta leading-relaxed">
                  {row.comment ? <Note text={row.comment} more={t.table.more} less={t.table.less} /> : <span className="text-(--rule-2)">—</span>}
                </TD>
              </TR>
            )
          })}
        </TBody>
      </Table>
    </section>
  )
}

/** Past this a note is an argument, and one row of it filled a whole screen. */
const LONG_NOTE = 180

/** A token's note: the first sentence, and the rest of a long one folded under it. */
function Note({ text, more, less }: { text: string; more: string; less: string }) {
  const end = text.search(/[.。](\s|$)/) + 1
  if (text.length <= LONG_NOTE || end === 0 || end >= text.length) return text
  return (
    <div className="flex flex-col gap-2">
      <span>{text.slice(0, end)}</span>
      <Fold more={more} less={less}>
        <p className="m-0">{text.slice(end).trim()}</p>
      </Fold>
    </div>
  )
}

/** Enough colours to be worth seeing side by side before reading them one by one. */
const WORTH_A_WALL = 3

/** The category's colours at a size a colour can be judged at. */
function Swatches({ rows }: { rows: TokenRow[] }) {
  const painted = rows.flatMap((row) => {
    const swatch = swatchFor(row.value, row.category)
    return swatch ? [{ name: row.name, swatch }] : []
  })
  if (painted.length < WORTH_A_WALL) return null
  return (
    <ul aria-hidden className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-3 p-0">
      {painted.map(({ name, swatch }) => (
        <li key={name} data-reveal="" className="flex min-w-0 flex-col gap-2">
          <span className="block h-20 rounded-(--radius) shadow-(--card-shadow)" style={{ background: swatch }} />
          <code className="truncate font-mono text-caption text-(--ink-2)">{name}</code>
        </li>
      ))}
    </ul>
  )
}
