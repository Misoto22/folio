'use client'

import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { OverlayArrow } from '../../lib/overlay-arrow'
import { SURFACE_FEATURE, SURFACE_PANEL } from '../../lib/surface'
import { useOverlayContainer } from '../../lib/overlay-container'
import { Kbd } from '../Kbd/Kbd'

/**
 * Wrap the app — or the smallest subtree that has tooltips — once. Radix needs
 * it to share the open/close timing between neighbouring triggers, which is
 * what stops a row of icon buttons flashing a tooltip per hover.
 */
export const TooltipProvider = TooltipPrimitive.Provider

export interface TooltipProps
  extends Pick<ComponentProps<typeof TooltipPrimitive.Root>, 'open' | 'defaultOpen' | 'onOpenChange' | 'delayDuration'> {
  /** The element the tooltip describes. Must be focusable. */
  children: ReactNode
  /**
   * The tip. Keep it to a phrase — a tooltip is unreachable on touch and
   * invisible to a reader who is scanning, so anything a user NEEDS belongs on
   * the page instead.
   */
  content: ReactNode
  /** A key that does the same thing, printed as a keycap after the tip. */
  shortcut?: string
  side?: ComponentProps<typeof TooltipPrimitive.Content>['side']
  /** Which end of the trigger the tip lines up with. */
  align?: ComponentProps<typeof TooltipPrimitive.Content>['align']
  sideOffset?: number
  /** Points at the trigger, for a dense row where the tip could belong to a neighbour. */
  arrow?: boolean
  /**
   * `plate` is the reversed ground, for a word or two. `panel` is the ground of
   * a menu, which carries a sentence or a small layout more calmly.
   */
  variant?: 'plate' | 'panel'
  /** Classes for the tip. */
  contentClassName?: string
}

const VARIANT = {
  plate: `max-w-64 rounded-(--radius) px-2.5 py-1.5 leading-snug ${SURFACE_FEATURE}`,
  panel: `max-w-80 rounded-(--tooltip-radius,var(--radius)) border-(length:--panel-edge-w,1px) p-(--tooltip-pad,0.625rem) leading-(--tooltip-lh,1.375) text-(--ink) ${SURFACE_PANEL}`,
} as const

/**
 * A short label on hover and on focus.
 *
 * `asChild` on the trigger by design: the tooltip must not add a wrapper that
 * swallows the trigger's own focus ring or breaks a flex row. It also means the
 * child has to be focusable — a `<div>` trigger gets no keyboard tooltip, which
 * is the failure this API shape makes obvious rather than silent.
 *
 * Not a replacement for an accessible name. An icon-only button still needs its
 * own `aria-label`; the tooltip repeats that name for sighted pointer users.
 *
 * @example
 * <TooltipProvider>
 *   <Tooltip content="Copy to clipboard">
 *     <Button iconOnly aria-label="Copy"><Copy size={16} /></Button>
 *   </Tooltip>
 * </TooltipProvider>
 */
export function Tooltip({
  children,
  content,
  shortcut,
  side = 'top',
  align = 'center',
  sideOffset = 6,
  arrow = false,
  variant = 'plate',
  contentClassName,
  ...root
}: TooltipProps) {
  const container = useOverlayContainer()

  return (
    <TooltipPrimitive.Root {...root}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={container ?? undefined}>
        <TooltipPrimitive.Content
          collisionBoundary={container ?? undefined}
          collisionPadding={8}
          side={side}
          align={align}
          sideOffset={sideOffset}
          data-folio-animated
          className={cn(
            'z-(--z-toast) font-sans text-xs wrap-anywhere',
            VARIANT[variant],
            'origin-(--radix-tooltip-content-transform-origin) data-[state=delayed-open]:animate-[folio-tip-in_var(--duration-fast)_var(--ease-enter)]',
            contentClassName,
          )}
        >
          {shortcut === undefined ? (
            content
          ) : (
            <span className="inline-flex items-center gap-2">
              {content}
              <Kbd className="border-current/40 bg-transparent text-current">{shortcut}</Kbd>
            </span>
          )}
          {arrow && (
            <TooltipPrimitive.Arrow asChild>
              <OverlayArrow
                className={variant === 'panel' ? 'fill-(--panel-bg) text-(--panel-border)' : 'fill-(--feature-surface) text-(--feature-surface)'}
              />
            </TooltipPrimitive.Arrow>
          )}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

export default Tooltip
