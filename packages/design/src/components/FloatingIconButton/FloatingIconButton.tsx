'use client'

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { warnBlankName } from '../../lib/warn'

export interface FloatingIconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /**
   * Which bottom corner the control is pinned to, in READING order —
   * `end` is the right in English and the left in Arabic. Naming the sides
   * `left`/`right` would have hard-coded one script's layout into the API.
   */
  position: 'start' | 'end'
  /** Accessible name — the button has no visible text, so this is its only name. */
  label: string
  children: ReactNode
}

/**
 * Full literal class strings per corner. Tailwind only generates classes it can
 * see verbatim in the source, so the side is never interpolated into a string.
 *
 * The start corner sits higher: browser and OS chrome (a download shelf, a
 * status toast) commonly occupies the corner where reading begins, and the
 * global scroll action keeps the far one.
 */
const POSITION_CLASS = { start: 'bottom-20 start-6', end: 'bottom-6 end-6' } as const

/**
 * A round action pinned to a screen corner.
 *
 * A translucent raised ground with a backdrop blur and the menu's own shadow, so
 * it reads as floating over whatever the page scrolls beneath it.
 *
 * Always 44px, whatever the density. A compact page shrinks the controls a
 * mouse aims at; this one is reached by a thumb that is not looking.
 *
 * @example
 * <FloatingIconButton position="end" label="Back to top" onClick={scrollUp}>
 *   <ArrowUp size={16} />
 * </FloatingIconButton>
 */
export function FloatingIconButton({
  position,
  label,
  children,
  className,
  ...rest
}: FloatingIconButtonProps) {
  warnBlankName('FloatingIconButton', 'label', label, 'the button is announced as "button" and nothing else')
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'fixed z-(--z-drawer) flex size-11 items-center justify-center rounded-(--radius-pill) border border-(--card-edge) shadow-(--panel-lift) bg-(--raised)/90 text-(--ink-2) backdrop-blur-sm pressable hover:text-(--ink) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none',
        POSITION_CLASS[position],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export default FloatingIconButton
