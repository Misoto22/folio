import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { SURFACE_CARD } from '../../lib/surface'

/**
 * Which edge the bar sticks to, or neither.
 *
 * `bottom` is the form footer — the actions stay in reach while a long form
 * scrolls under them. `top` is the filter bar over a list. `static` is the same
 * bar with no stickiness, for a short page or a bar inside a dialog that is
 * already the height of its content. `inline` is not at an edge at all: a small
 * raised plate that hugs its controls, for the formatting buttons over an
 * editor or the zoom controls beside a canvas.
 */
export type ToolbarPosition = 'bottom' | 'top' | 'static' | 'inline'

export type ToolbarAlign = 'start' | 'center' | 'end' | 'between'

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Names the bar for a screen reader — "Form actions", "List filters".
   * Required, because a group with no name is announced as "group" and a page
   * with two of them is a page with two identical announcements.
   */
  label: string
  /** Which edge the bar sticks to. See {@link ToolbarPosition}. */
  position?: ToolbarPosition
  /** Where the contents sit along the inline axis. */
  align?: ToolbarAlign
  children: ReactNode
}

const POSITION: Record<ToolbarPosition, string> = {
  bottom: 'gap-3 bg-(--paper) px-4 py-3 sticky bottom-0 z-(--z-sticky) border-t border-(--rule-2)',
  top: 'gap-3 bg-(--paper) px-4 py-3 sticky top-0 z-(--z-sticky) border-b border-(--rule-2)',
  static: 'gap-3 bg-(--paper) px-4 py-3 border-t border-(--rule-2)',
  /* 4px of air around an 8px control inside a 12px plate, so the corners are
     concentric. */
  inline: `w-fit max-w-full gap-1 rounded-(--radius-lg) ${SURFACE_CARD} p-1`,
}

const ALIGN: Record<ToolbarAlign, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
}

/**
 * The bar of actions at the edge of a working surface.
 *
 * Two page templates built the same thing independently — a sticky strip on
 * `--paper` with a rule along the edge it sticks to — which is the signal that
 * it belongs here rather than in each of them.
 *
 * The ground is opaque `--paper` and not a blur. Content scrolls UNDER this
 * bar, so anything translucent puts the last row of a table behind the submit
 * button and makes both unreadable; `FloatingIconButton` blurs because it
 * floats over a gap, which is a different problem.
 *
 * It is not `role="toolbar"`. That role's contract is a single tab stop with
 * arrow keys moving between the controls inside it, and this implements no such
 * thing — declaring the role without the behaviour tells a screen-reader user
 * to press arrow keys that do nothing. It is a named `group`, so the controls
 * keep their own places in the tab order and the bar is still announced.
 *
 * Controls that belong together go in a `ButtonGroup` or a `ToggleGroup` inside
 * it. Each names itself, so the bar reads as named clusters rather than as a row
 * of ten buttons.
 *
 * @example
 * <Toolbar label="Form actions">
 *   <Button variant="secondary">Cancel</Button>
 *   <Button type="submit">Save changes</Button>
 * </Toolbar>
 * @example
 * <Toolbar label="List filters" position="top" align="between">…</Toolbar>
 */
export function Toolbar({
  label,
  position = 'bottom',
  align = 'end',
  className,
  children,
  ...rest
}: ToolbarProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'flex flex-wrap items-center',
        POSITION[position],
        ALIGN[align],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}

export default Toolbar
