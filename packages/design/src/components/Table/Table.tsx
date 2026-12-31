import { ArrowDown, ArrowUp, ChevronsUpDown } from '../../icons'
import type { HTMLAttributes, ReactNode, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { OrderedBody } from '../../lib/ordered-body'
import { SURFACE_CARD } from '../../lib/surface'
import { warnBlankName } from '../../lib/warn'
import { Checkbox, type CheckboxProps } from '../Checkbox/Checkbox'
import { SkeletonLine } from '../Skeleton/Skeleton'


export type TableAlign = 'start' | 'center' | 'end'

/**
 * Which rules the table draws.
 *
 * `rows` is the default and the right answer for reading down a column: one
 * hairline between records and nothing else, so the eye tracks a line across
 * without a grid competing for it. `grid` adds the vertical rules a dense
 * numeric table needs to keep columns apart. `bordered` puts an edge around the
 * whole thing, for a table that sits loose on a page rather than inside a card
 * that already has one. `none` is for a table inside something that draws its
 * own structure.
 */
export type TableBorders = 'rows' | 'grid' | 'bordered' | 'bordered-grid' | 'none'

const ALIGN: Record<TableAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
}

/**
 * Every rule the table draws, expressed from ONE element.
 *
 * Not React context, which was the first attempt: `createContext` makes the
 * module client-only, which turned every table on every page into a hydration
 * boundary and took the static build down with it. Descendant selectors from
 * the wrapper reach the same cells, cost nothing at runtime, and keep the whole
 * component server-renderable.
 *
 * `--table-pad-x` rather than a padding class per mode, because the ruled
 * variants need symmetric padding inside their boxes while the plain one wants
 * a trailing gap and no leading one.
 */
const ROWS =
  '[&_thead]:border-b [&_thead]:border-(--rule-divider) [&_tbody_tr]:border-b [&_tbody_tr]:border-(--rule) [&_tbody_tr:last-child]:border-b-0 [&_tfoot]:border-t [&_tfoot]:border-(--rule-2)'
const SOFT_HEAD = '[&_thead]:border-(--rule-2)'
const COLUMNS =
  '[&_th]:border-e [&_td]:border-e [&_th]:border-(--rule) [&_td]:border-(--rule) [&_th:last-child]:border-e-0 [&_td:last-child]:border-e-0'
const BOXED = `rounded-(--radius-lg) ${SURFACE_CARD} [--table-ground:var(--raised)] [--table-pad-x:0.75rem] [&_caption:not(.sr-only)]:px-3 [&_caption:not(.sr-only)]:pt-3`

/**
 * A row or a header with a ground of its own needs air at both ends and a corner,
 * or its words stand on the edge of the grey.
 */
const SHADED =
  '[--table-ground:color-mix(in_oklab,var(--ink)_6%,var(--raised))] [&_:is(th,td):first-child]:ps-3 [&_:is(th,td):last-child]:pe-3 [&_:is(tbody,thead)_:is(th,td):first-child]:rounded-s-(--radius-inner) [&_:is(tbody,thead)_:is(th,td):last-child]:rounded-e-(--radius-inner)'

const BORDERS: Record<TableBorders, string> = {
  rows: ROWS,
  grid: cn(ROWS, COLUMNS, '[--table-pad-x:0.75rem]'),
  bordered: cn(ROWS, SOFT_HEAD, BOXED),
  'bordered-grid': cn(ROWS, SOFT_HEAD, COLUMNS, BOXED),
  none: '',
}

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  /**
   * Describes the table for a screen reader, which cannot see the heading above
   * it. Rendered as a visually-hidden `<caption>` — required, because an
   * unnamed table in a page with three tables is unnavigable.
   */
  caption: string
  /** Prints the caption instead of hiding it. */
  showCaption?: boolean
  /**
   * Pins the header row while the body scrolls. Needs a bounded height, from
   * `maxHeight` or from a constraining parent — otherwise the page scrolls, not
   * the table, and nothing sticks.
   */
  stickyHeader?: boolean
  /**
   * The tallest the table may grow before its body scrolls, as a CSS length.
   * It lands on the scrolling region, which `className` cannot reach.
   */
  maxHeight?: string
  /**
   * Shades the row under the pointer, for a wide table where the eye loses the
   * line. It is a reading aid and not a control: a row that opens something
   * holds a link.
   */
  hoverRows?: boolean
  /** Which rules to draw. See {@link TableBorders}. */
  borders?: TableBorders
  /** Tightens the row padding, for a table that is mostly numbers. */
  density?: 'comfortable' | 'compact'
}

/**
 * A ruled data table.
 *
 * Wrapped in its own horizontally scrolling container, because a table is the
 * one block that legitimately exceeds the measure — and a page that scrolls
 * sideways as a whole is a layout bug, while a table that does is a table.
 *
 * That container is focusable, and it has to be. A scrollable region whose
 * contents are not themselves focusable is unreachable by keyboard: there is no
 * element to Tab to and therefore no way to press an arrow key at it, so the
 * columns past the fold simply do not exist for anyone not using a mouse.
 *
 * It is also POSITIONED, which is not decoration. `sr-only` is
 * `position: absolute`, so a visually-hidden label in a cell resolves against
 * the nearest positioned ancestor — and with none between it and the document,
 * it escapes the scroll container and every `overflow-hidden` around it, and
 * widens the page by however far the table happens to be scrolled.
 *
 * No zebra striping at any border setting. In a monochrome system a striped row
 * is a second surface competing with the page ground, and the hairline between
 * rows is already enough to track a line across.
 *
 * @example
 * <Table caption="Deploy history">
 *   <THead><TR><TH>Commit</TH><TH align="end" sortable sortDirection={dir} onSort={sort}>Duration</TH></TR></THead>
 *   <TBody><TR><TD>a1b2c3d</TD><TD align="end">2m 14s</TD></TR></TBody>
 * </Table>
 * @example
 * <Table caption="Inventory" borders="bordered-grid" density="compact">…</Table>
 */
export function Table({
  caption,
  showCaption = false,
  stickyHeader = false,
  maxHeight,
  hoverRows = false,
  borders = 'rows',
  density = 'comfortable',
  className,
  children,
  ...rest
}: TableProps) {
  warnBlankName('Table', 'caption', caption, 'the table is announced with no name and a reader arrives in it with no idea what it lists')
  const isShaded = hoverRows || stickyHeader
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption}
      data-table-density={density}
      className={cn(
        'relative w-full overflow-x-auto scroll-slim',
        BORDERS[borders],
        hoverRows && '[&_tbody_tr:hover]:bg-(--control-fill)',
        isShaded && borders !== 'bordered' && borders !== 'bordered-grid' && SHADED,
      )}
      style={maxHeight === undefined ? undefined : { maxHeight, overflowY: 'auto' }}
    >
      <table
        className={cn(
          'w-full border-collapse text-start text-sm',
          // The rule is redrawn as a hard inset line: under `border-collapse` a
          // sticky header's own border scrolls away with the first row.
          stickyHeader &&
            '[&_thead_th]:shadow-[inset_0_-1px_0_var(--rule-2)] [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-(--z-rule) [&_thead]:bg-[var(--table-ground,var(--paper))]',
          className,
        )}
        {...rest}
      >
        <caption className={cn(showCaption ? 'pb-3 text-start text-base font-medium text-(--ink)' : 'sr-only')}>
          {caption}
        </caption>
        {children}
      </table>
    </div>
  )
}

/** Header group. The rule under it is drawn by the table's border setting. */
export function THead({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={className} {...rest} />
}

export interface TBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  /**
   * Slides each row to its new place when the order changes, so a sort shows
   * which rows went up. Needs a `key` per record: a row keyed by its index is the
   * same row with other words in it. Still for a reader who asked for less motion.
   */
  animateOrder?: boolean
}

export function TBody({ animateOrder = false, className, ...rest }: TBodyProps) {
  // The moving one is a client component, so a table that never moves stays one a
  // server can render on its own.
  return animateOrder ? (
    <OrderedBody className={className} {...rest} />
  ) : (
    <tbody className={className} {...rest} />
  )
}

/** Totals, or a summary of the rows above. Ruled off by the table's border setting. */
export function TFoot({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tfoot className={cn('font-medium', className)} {...rest} />
}

export interface TRProps extends HTMLAttributes<HTMLTableRowElement> {
  /**
   * Shades the row as chosen. A look only: the `TableSelect` in the row is what
   * tells a screen reader, so a selected row without one is selected for the eye
   * alone.
   */
  selected?: boolean
}

/** One record. */
export function TR({ selected = false, className, ...rest }: TRProps) {
  return (
    <tr
      data-state={selected ? 'selected' : undefined}
      className={cn(selected && 'bg-(--control-fill)', className)}
      {...rest}
    />
  )
}

export type SortDirection = 'ascending' | 'descending' | 'none'

export interface THProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Which edge the column's contents sit against. Numbers belong at `end`. */
  align?: TableAlign
  /** Makes the label a button and shows the sort marker. */
  sortable?: boolean
  /**
   * Which way this column is sorted. Also set as `aria-sort`, which is the
   * only way a screen reader learns a table is ordered at all — a caret drawn
   * in the header tells it nothing.
   */
  sortDirection?: SortDirection
  onSort?: () => void
}

/**
 * Cell padding, in one string both cells share.
 *
 * `--table-pad-x` is 0 by default and set by the ruled variants, so the plain
 * table keeps its trailing gap and no leading one while a boxed table gets
 * symmetric padding inside its border.
 */
const CELL =
  'px-[var(--table-pad-x,0)] [&:not(:last-child)]:pe-[calc(var(--table-pad-x,0px)+--spacing(6))]'

const SORT_ICON = {
  ascending: ArrowUp,
  descending: ArrowDown,
  none: ChevronsUpDown,
} as const

/**
 * A column label: smaller than the data and quieter, so it never reads as data.
 *
 * As a row's own name, with `scope="row"` in the body, it is set as data is.
 *
 * When sortable, the label becomes a `<button>` INSIDE the `<th>` rather than
 * the `<th>` becoming clickable: a cell with a click handler is not focusable
 * and not announced as a control, so the sort exists only for a mouse.
 *
 * Sorting is per column and opt-in. A table where every header is a button
 * invites the reader to try sorting a column the data cannot be ordered by.
 */
export function TH({
  align = 'start',
  sortable = false,
  sortDirection = 'none',
  onSort,
  className,
  children,
  ...rest
}: THProps) {
  const Icon = SORT_ICON[sortDirection]

  return (
    <th
      scope="col"
      aria-sort={sortable ? sortDirection : undefined}
      className={cn(CELL, 'font-medium', rest.scope === 'row' ? 'py-[var(--table-pad-y)] align-baseline text-sm text-(--ink)' : 'py-3 align-bottom whitespace-nowrap text-[13px] text-(--ink-3-aa)', ALIGN[align], className)}
      {...rest}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            // The label is one line of small type, so the target is grown past it.
            "group relative inline-flex items-center gap-1.5 font-[inherit] before:absolute before:-inset-x-2 before:-inset-y-3.5 before:content-['']",
            'transition-colors duration-(--duration-fast) hover:text-(--ink)',
            sortDirection === 'none' ? 'text-(--ink-3-aa)' : 'text-(--ink)',
          )}
        >
          {children}
          <Icon
            size={12}
            aria-hidden
            className={cn(
              'shrink-0 transition-opacity',
              sortDirection === 'none' && 'opacity-70 group-hover:opacity-100',
            )}
          />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export interface TDProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Which edge the cell's contents sit against. Match the column's header. */
  align?: TableAlign
}

/**
 * A body cell.
 *
 * Aligned on the first line's BASELINE. A cell holding a paragraph lines its
 * first line up with a two-word term beside it, and a status pill or a button
 * sits on the same line as the words in its row, though its box is taller.
 *
 * A row whose cells hold no words at all, only a checkbox or a picture, has no
 * baseline to share. Pass `className="align-middle"` on those.
 */
export function TD({ align = 'start', className, ...rest }: TDProps) {
  return (
    <td
      className={cn(CELL, 'py-[var(--table-pad-y)] align-baseline text-(--ink-2)', ALIGN[align], className)}
      {...rest}
    />
  )
}

export interface TableSelectProps extends Pick<CheckboxProps, 'checked' | 'defaultChecked' | 'onCheckedChange' | 'disabled'> {
  /**
   * What the box selects: "Select a1b2c3d" in a row, "Select all deploys" in the
   * header. A column of boxes all named "Select" cannot be told apart.
   */
  label: string
  /**
   * Renders the header's cell. Pass `checked="indeterminate"` there while only
   * some of the rows are chosen.
   */
  header?: boolean
  className?: string
}

/**
 * The checkbox cell that selects a row, or all of them from the header.
 *
 * It holds no state. Selection belongs to whoever acts on it, usually a toolbar
 * above the table, so this takes `checked` and reports changes.
 *
 * @example
 * <TR selected={chosen.has(row.id)}>
 *   <TableSelect label={`Select ${row.name}`} checked={chosen.has(row.id)} onCheckedChange={() => toggle(row.id)} />
 *   <TD>{row.name}</TD>
 * </TR>
 */
export function TableSelect({ label, header = false, className, ...box }: TableSelectProps) {
  const Cell = header ? 'th' : 'td'
  return (
    <Cell
      scope={header ? 'col' : undefined}
      className={cn('w-px py-2 ps-[max(var(--table-pad-x,0px),--spacing(1))] pe-4 text-start align-middle', className)}
    >
      <Checkbox
        aria-label={label}
        // The drawn box is 18px; the target around it is the whole cell's height.
        className="relative before:absolute before:-inset-3 before:content-[''] align-middle"
        {...box}
      />
    </Cell>
  )
}

export interface TableEmptyProps extends HTMLAttributes<HTMLTableSectionElement> {
  /** How many columns the message spans. */
  columns: number
  /** An `EmptyState` at `size="sm"`, or a sentence. */
  children: ReactNode
}

/**
 * The body of a table with no rows. Use it in place of `TBody`.
 *
 * The header stays, which tells the reader what would be listed here.
 */
export function TableEmpty({ columns, children, className, ...rest }: TableEmptyProps) {
  return (
    <tbody className={className} {...rest}>
      <tr>
        {/* An EmptyState brings its own padding; a bare sentence has none. */}
        <td colSpan={columns} className="py-6 text-center text-(--ink-3-aa) has-[>div]:py-0">
          {children}
        </td>
      </tr>
    </tbody>
  )
}

export interface TableLoadingProps extends Omit<HTMLAttributes<HTMLTableSectionElement>, 'children'> {
  /** How many columns to hold open. */
  columns: number
  /** How many rows. Match the page size, so the table does not jump as they land. */
  rows?: number
  /** Says what is loading. The bars themselves are silent. */
  label: string
}

/** The body of a table whose rows are on their way. Use it in place of `TBody`. */
export function TableLoading({ columns, rows = 3, label, className, ...rest }: TableLoadingProps) {
  return (
    <tbody
      aria-busy="true"
      data-folio-animated
      className={cn('animate-pulse motion-reduce:animate-none', className)}
      {...rest}
    >
      {Array.from({ length: rows }, (_, row) => (
        <tr key={row}>
          {Array.from({ length: columns }, (_, column) => (
            <td key={column} className={cn(CELL, 'py-[var(--table-pad-y)]')}>
              {row === 0 && column === 0 && (
                <span role="status" className="sr-only">
                  {label}
                </span>
              )}
              {/* As tall as the line of text it stands in for. */}
              <SkeletonLine className={column === 0 ? 'my-1 w-3/4' : 'my-1 w-1/2'} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}

export default Table
