'use client'

import * as PopoverPrimitive from '@radix-ui/react-popover'
import { CloseButton } from '../CloseButton/CloseButton'
import { useRef, type ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { RememberOpener, useFocusReturn } from '../../lib/focus-return'
import { OverlayArrow } from '../../lib/overlay-arrow'
import { SURFACE_PANEL } from '../../lib/surface'
import { useOverlayContainer } from '../../lib/overlay-container'

/** Radix Popover root, trigger, anchor and close, as typed passthroughs. */
export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor
export const PopoverClose = PopoverPrimitive.Close

export interface PopoverContentProps
  extends ComponentProps<typeof PopoverPrimitive.Content> {
  /** Names the panel for assistive tech. Required — a popover is a dialog. */
  label: string
  /** Show the top-end close control. */
  showClose?: boolean
  /** Names the close control, in the reader's language. */
  closeLabel?: string
  /**
   * Points at the anchor. Worth it when several controls sit close together and
   * the panel could belong to any of them; on its own it is one more shape.
   */
  arrow?: boolean
}

/**
 * A panel anchored to a control, holding content the reader can interact with.
 *
 * The line against `Tooltip` is not visual, it is behavioural: a tooltip
 * describes and cannot be entered; a popover holds things you tab to. Anything
 * with a link, a field or a button in it is a popover, and putting that inside
 * a tooltip makes it unreachable — the tooltip closes as soon as focus tries to
 * move into it.
 *
 * Against `DropdownMenu`: a menu is a list of actions with menu semantics and
 * arrow-key navigation. A popover is free-form, and its contents Tab like the
 * rest of the page.
 *
 * @example
 * <Popover>
 *   <PopoverTrigger asChild><Button variant="secondary">Filters</Button></PopoverTrigger>
 *   <PopoverContent label="Filters">
 *     <Field label="Status"><Select>…</Select></Field>
 *   </PopoverContent>
 * </Popover>
 */
export function PopoverContent({
  label,
  showClose = false,
  closeLabel = 'Close',
  arrow = false,
  className,
  sideOffset = 8,
  children,
  onCloseAutoFocus,
  onInteractOutside,
  ...rest
}: PopoverContentProps) {
  const container = useOverlayContainer()
  const { opener, giveFocusBack } = useFocusReturn()
  // A press elsewhere is the reader going there, so nothing is given back.
  const hasLeft = useRef(false)

  return (
    <PopoverPrimitive.Portal container={container ?? undefined}>
      <PopoverPrimitive.Content
        collisionBoundary={container ?? undefined}
        collisionPadding={8}
        aria-label={label}
        sideOffset={sideOffset}
        data-folio-animated
        className={cn(
          'z-(--z-dropdown) w-72 rounded-(--popover-radius,var(--radius-lg)) border-(length:--panel-edge-w,1px) p-4 [--pop-from:var(--popover-from)]',
          // Capped by the room Radix measured, or a tall panel on a short
          // screen puts its last control where nothing can scroll to it. Not
          // with an arrow, which sits outside the box and would be clipped.
          !arrow &&
            'max-h-(--radix-popover-content-available-height) overflow-y-auto overscroll-contain scroll-slim',
          SURFACE_PANEL,
          'data-[state=open]:animate-[folio-pop-in_var(--duration-base)_var(--ease-enter)] data-[state=closed]:animate-[folio-pop-out_var(--duration-exit)_var(--ease-exit)_forwards] origin-(--radix-popper-transform-origin)',
          className,
        )}
        {...rest}
        onInteractOutside={(event) => {
          onInteractOutside?.(event)
          if (!event.defaultPrevented) hasLeft.current = true
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          if (!event.defaultPrevented && !hasLeft.current) giveFocusBack()
          hasLeft.current = false
        }}
      >
        <RememberOpener into={opener} />
        {children}
        {showClose && (
          <PopoverPrimitive.Close asChild>
            <CloseButton label={closeLabel} size="sm" className="absolute end-2 top-2" />
          </PopoverPrimitive.Close>
        )}
        {arrow && (
          <PopoverPrimitive.Arrow asChild>
            <OverlayArrow className="fill-(--panel-bg) text-(--panel-border)" />
          </PopoverPrimitive.Arrow>
        )}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

export default Popover
