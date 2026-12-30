'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { X, type IconComponent } from '../icons'
import { cn } from './cn'
import { iconGlyph } from './icon-slot'

/**
 * The parts every modal shares: scrim, header, scrolling body, footer, close.
 *
 * `Dialog` and `Sheet` had each typed their own copy, and `AlertDialog` would
 * have been the third. What stays in each component is what is truly its own:
 * where the panel sits, how it arrives, and what may dismiss it.
 */

export type ModalTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const PLATE: Record<ModalTone, string> = {
  neutral: 'bg-(--control-fill) text-(--ink)',
  info: 'bg-(--control-fill) text-(--ink)',
  success: 'bg-(--ok-soft) text-(--ok)',
  warning: 'bg-(--warn-soft) text-(--warn)',
  danger: 'bg-(--danger-soft) text-(--danger)',
}

/** The layer behind the panel. `contained` sizes it to a named container. */
export function ModalScrim({ contained }: { contained: boolean }) {
  return (
    <DialogPrimitive.Overlay
      data-folio-animated
      className={cn(
        'inset-0 z-(--z-overlay) bg-(--scrim) data-[state=open]:animate-[folio-fade-in_var(--duration-fast)_var(--ease)] data-[state=closed]:animate-[folio-fade-out_var(--duration-fast)_var(--ease)]',
        contained ? 'absolute' : 'fixed',
      )}
    />
  )
}

interface ModalHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode
  description?: ReactNode
  /** Keep the words for assistive tech and take them off the screen. */
  concealed?: boolean
  icon?: IconComponent | ReactNode
  tone?: ModalTone
  /** Leave room at the end for the close control. */
  clearsClose?: boolean
}

/** Title and description, with an optional glyph on a plate beside them. */
export function ModalHeader({
  title,
  description,
  concealed = false,
  icon,
  tone = 'neutral',
  clearsClose = true,
  className,
  ...rest
}: ModalHeaderProps) {
  if (title === undefined && description === undefined) return null
  return (
    <div
      className={cn(
        'mb-4 flex shrink-0 items-start gap-4',
        clearsClose && 'pe-8',
        concealed && 'sr-only',
        className,
      )}
      {...rest}
    >
      {icon && (
        <span
          aria-hidden
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-(--radius-control)',
            PLATE[tone],
          )}
        >
          {iconGlyph(icon, 20)}
        </span>
      )}
      <div className={cn('flex min-w-0 flex-col gap-1', icon && 'pt-1')}>
        {title !== undefined && (
          <DialogPrimitive.Title className="m-0 font-heading text-[length:var(--fs-item)] font-normal text-(--ink)">
            {title}
          </DialogPrimitive.Title>
        )}
        {description !== undefined && (
          <DialogPrimitive.Description className="m-0 text-sm leading-relaxed text-(--ink-3-aa)">
            {description}
          </DialogPrimitive.Description>
        )}
      </div>
    </div>
  )
}

/**
 * True while the element holds more than it can show.
 *
 * The content wrapper is watched as well as the box: a list that grows inside a
 * panel already at its maximum height changes nothing about the box.
 */
function useOverflows() {
  const ref = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)

  useEffect(() => {
    const box = ref.current
    if (!box || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      setOverflows(box.scrollHeight > box.clientHeight + 1)
    })
    observer.observe(box)
    if (box.firstElementChild) observer.observe(box.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return { ref, overflows }
}

/**
 * The part that scrolls while the header and footer hold still.
 *
 * It runs to the panel's own edges so the scrollbar sits on the border rather
 * than inside the padding. Only while there is something to scroll does it take
 * a tab stop, which is how a keyboard reaches text with no control in it, and
 * draw a hairline above and below, which is what says the text continues.
 */
export function ModalBody({ children }: { children: ReactNode }) {
  const { ref, overflows } = useOverflows()
  return (
    <div
      ref={ref}
      data-slot="modal-body"
      data-overflows={overflows || undefined}
      tabIndex={overflows ? 0 : undefined}
      className="-mx-6 min-h-0 flex-1 overflow-y-auto overscroll-contain border-y border-transparent px-6 py-1 scroll-hairline data-[overflows]:border-(--rule) data-[overflows]:py-3 focus-visible:-outline-offset-2"
    >
      <div>{children}</div>
    </div>
  )
}

/** The actions, held at the bottom of the panel and aligned to its end. */
export function ModalFooter({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="modal-footer"
      className="mt-5 flex shrink-0 flex-wrap items-center justify-end gap-3"
    >
      {children}
    </div>
  )
}

/** The X in the top-end corner: a 16px glyph in a 44px target. */
export function ModalClose({ label, ...rest }: ComponentProps<'button'> & { label: string }) {
  return (
    <DialogPrimitive.Close
      data-slot="modal-close"
      aria-label={label}
      className="absolute end-3 top-3 z-(--z-rule) grid size-11 place-items-center rounded-(--radius-pill) text-(--ink-3-aa) transition-colors duration-(--duration-fast) hover:bg-(--stone) hover:text-(--ink)"
      {...rest}
    >
      <X size={16} aria-hidden />
    </DialogPrimitive.Close>
  )
}
