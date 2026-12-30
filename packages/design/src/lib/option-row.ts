/**
 * One row of a list to choose from, shared by `Select` and `Autocomplete`.
 *
 * Its height is the field's own, handed down as `--option-h`, so the list reads
 * as the field unrolled.
 */
export const OPTION_ROW =
  'flex min-h-(--option-h) cursor-pointer select-none items-center gap-(--row-gap,0.5rem) rounded-(--radius-row) ps-2.5 pe-(--row-pe,0.625rem) py-(--row-py,0.25rem) text-sm text-(--row-ink,var(--ink-2)) outline-none not-first:mt-(--row-space,0px)'

/** The place the tick keeps at the end of a row, so choosing one changes no width. */
export const OPTION_TICK =
  'ms-auto grid size-(--row-tick-box,0.875rem) shrink-0 place-items-center [--ico-m:var(--row-tick,0.875rem)]'
