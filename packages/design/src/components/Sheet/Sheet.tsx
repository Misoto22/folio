'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { RememberOpener, useFocusReturn } from '../../lib/focus-return'
import { ModalBody, ModalClose, ModalFooter, ModalHeader, ModalScrim } from '../../lib/modal'
import { SURFACE_PANEL_THICK } from '../../lib/surface'
import { useOverlayContainer } from '../../lib/overlay-container'
import { useSheetDrag } from './useSheetDrag'

/** Radix Dialog root, trigger and close — a sheet IS a dialog, docked. */
export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export type SheetSide = 'start' | 'end' | 'top' | 'bottom'
export type SheetSize = 'sm' | 'md' | 'lg' | 'full'

/**
 * Full literal class strings per edge, because Tailwind only generates what it
 * can see verbatim. The inline sides are named in READING order, so a sheet
 * docked to `end` comes from the right in English and the left in Arabic.
 */
const SIDE: Record<SheetSide, string> = {
  start:
    'inset-y-0 start-0 h-full border-e-(length:--panel-edge-w,1px) data-[state=closed]:-translate-x-full rtl:data-[state=closed]:translate-x-full',
  end: 'inset-y-0 end-0 h-full border-s-(length:--panel-edge-w,1px) data-[state=closed]:translate-x-full rtl:data-[state=closed]:-translate-x-full',
  top: 'inset-x-0 top-0 w-full border-b-(length:--panel-edge-w,1px) data-[state=closed]:-translate-y-full',
  bottom:
    'inset-x-0 bottom-0 w-full border-t-(length:--panel-edge-w,1px) data-[state=closed]:translate-y-full',
}

/**
 * How far the panel reaches from its edge, so one word means the same thing on
 * every side: a width for a column, a height for a band.
 */
const REACH: Record<'inline' | 'block', Record<SheetSize, string>> = {
  inline: {
    sm: 'w-[min(20rem,92vw)]',
    md: 'w-[min(24rem,92vw)]',
    lg: 'w-[min(36rem,92vw)]',
    full: 'w-full',
  },
  block: {
    sm: 'max-h-[50vh]',
    md: 'max-h-[85vh]',
    lg: 'max-h-[95vh]',
    full: 'h-full',
  },
}

/** Where the grab bar lies: along the edge that faces the page. */
const GRIP: Record<SheetSide, { strip: string; bar: string }> = {
  start: { strip: 'inset-y-0 end-0 w-6', bar: 'h-9 w-1' },
  end: { strip: 'inset-y-0 start-0 w-6', bar: 'h-9 w-1' },
  top: { strip: 'inset-x-0 bottom-0 h-6', bar: 'h-1 w-9' },
  bottom: { strip: 'inset-x-0 top-0 h-6', bar: 'h-1 w-9' },
}

export interface SheetContentProps
  extends Omit<ComponentProps<typeof DialogPrimitive.Content>, 'title'> {
  /** Which edge it is docked to. `end` by default. */
  side?: SheetSide
  /**
   * How far it reaches from its edge. On `start` and `end` that is a width of
   * 20, 24 or 36rem; on `top` and `bottom` a height limit of 50, 85 or 95vh.
   * `full` covers the screen.
   */
  size?: SheetSize
  title: ReactNode
  description?: ReactNode
  /** Hide the title visually while keeping it for assistive tech. */
  hideTitle?: boolean
  /**
   * The actions, held at the end of the panel while the content scrolls above
   * them. A filter list whose Apply button is below forty rows has no Apply
   * button as far as most readers can tell.
   */
  footer?: ReactNode
  /**
   * Draws a grab bar and lets the panel be dragged off its edge to close.
   *
   * For touch, where reaching the X means reaching across the screen. The bar
   * and the title take the drag and the content does not, so a flick through a
   * list never closes it. The X stays: a drag can only be an extra way out,
   * because some readers cannot make one.
   */
  handle?: boolean
  /** Accessible close action, supplied by the host locale. */
  closeLabel?: string
}

/**
 * A panel docked to an edge of the viewport.
 *
 * It is a modal dialog — Radix's, so the focus trap, the escape key, the scroll
 * lock and the `aria-modal` wiring are the same ones `Dialog` gets. The only
 * differences are where it sits and which way it arrives, which is why this
 * shares that implementation rather than reproducing it: a second focus trap is
 * a second focus trap to get wrong.
 *
 * The title is required, visible or not. A modal with no accessible name drops
 * a screen reader into an unnamed region with no way back out.
 *
 * Portals into the element an enclosing `OverlayContainer` names, docking to
 * that element's edge rather than the viewport's when there is one.
 *
 * @example
 * <Sheet>
 *   <SheetTrigger asChild><Button variant="secondary">Filters</Button></SheetTrigger>
 *   <SheetContent title="Filters" description="Narrow the list.">…</SheetContent>
 * </Sheet>
 */
export function SheetContent({
  side = 'end',
  size = 'md',
  title,
  description,
  hideTitle = false,
  footer,
  handle = false,
  closeLabel = 'Close',
  className,
  children,
  onCloseAutoFocus,
  ...rest
}: SheetContentProps) {
  const container = useOverlayContainer()
  const { opener, giveFocusBack } = useFocusReturn()
  const drag = useSheetDrag(side)
  const axis = side === 'start' || side === 'end' ? 'inline' : 'block'
  const holdsStill = handle || footer !== undefined

  return (
    <DialogPrimitive.Portal container={container ?? undefined}>
      <ModalScrim contained={container !== null} />
      <DialogPrimitive.Content
        data-side={side}
        // The panel's own assertion that its travel is decorative — the scrim
        // beside it always made one and this half never did, so under reduced
        // motion the fade was cancelled and the panel still slid the whole
        // width of itself, which reads worse than leaving both alone. See the
        // reduced-motion block in keyframes.css for what the marker now means:
        // documentation with teeth, over a universal floor that no longer
        // depends on anyone remembering it.
        data-folio-animated
        className={cn(
          'folio-sheet fixed z-(--z-modal) flex flex-col overflow-y-auto p-6 scroll-slim',
          SURFACE_PANEL_THICK,
          SIDE[side],
          REACH[axis][size],
          // The content scrolls instead of the panel once something has to hold
          // still beside it.
          holdsStill && 'overflow-hidden',
          side === 'bottom' && 'pb-[max(1.5rem,env(safe-area-inset-bottom))]',
          // Docked to the container's edge, and capped by its box — the widths
          // above are read against the viewport and would overflow a frame.
          container && 'absolute max-h-full max-w-full',
          className,
        )}
        {...rest}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          if (!event.defaultPrevented) giveFocusBack()
        }}
      >
        <RememberOpener into={opener} />
        {handle && (
          <div
            aria-hidden
            data-slot="sheet-handle"
            className={cn(
              'absolute z-(--z-rule) grid cursor-grab touch-none place-items-center',
              GRIP[side].strip,
            )}
            {...drag}
          >
            <span className={cn('rounded-(--radius-pill) bg-(--control-edge)', GRIP[side].bar)} />
          </div>
        )}

        <ModalHeader
          title={title}
          description={description}
          concealed={hideTitle}
          className={cn(handle && !hideTitle && 'cursor-grab touch-none')}
          {...(handle ? drag : undefined)}
        />

        <ModalClose label={closeLabel} />

        {holdsStill ? (
          <>
            <ModalBody>{children}</ModalBody>
            {footer !== undefined && <ModalFooter>{footer}</ModalFooter>}
          </>
        ) : (
          children
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export default Sheet
