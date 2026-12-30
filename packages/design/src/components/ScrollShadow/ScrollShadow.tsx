'use client'

import { useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { warnBlankName } from '../../lib/warn'

export interface ScrollShadowProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /**
   * Names the region. Required: the box is a keyboard stop, which is the only
   * way to scroll it without a pointer, and an unnamed stop says nothing.
   */
  label: string
  /**
   * The axis that scrolls and fades. `horizontal` lays its content on one line
   * as wide as it needs; `vertical` needs a height from `className`.
   */
  orientation?: 'vertical' | 'horizontal'
  /** How far the content takes to fade: 16 / 32 / 48px. */
  size?: 'sm' | 'md' | 'lg'
  /**
   * Hides the scrollbar, for a strip of chips or tabs where it would cover the
   * content. The fades are then the only sign there is more.
   */
  hideScrollbar?: boolean
}

type Edges = 'none' | 'start' | 'end' | 'both'

const SIZE = {
  sm: '[--fade:--spacing(4)]',
  md: '[--fade:--spacing(8)]',
  lg: '[--fade:--spacing(12)]',
} as const

/**
 * Two stops, each zero until its edge has something past it. The scroll padding
 * matches, so focus moving to an item under a fade brings it into the clear.
 */
const FADE =
  '[--fade-start:0px] [--fade-end:0px] data-[fade=start]:[--fade-start:var(--fade)] data-[fade=end]:[--fade-end:var(--fade)] data-[fade=both]:[--fade-start:var(--fade)] data-[fade=both]:[--fade-end:var(--fade)] [mask-image:linear-gradient(var(--fade-to),transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)]'

const AXIS = {
  vertical: 'overflow-y-auto [--fade-to:to_bottom] scroll-py-(--fade)',
  horizontal: 'overflow-x-auto [--fade-to:to_right] rtl:[--fade-to:to_left] scroll-px-(--fade)',
} as const

/**
 * Which edges have content past them. Scroll offsets are read without their
 * sign, because a right-to-left strip counts down from zero, and with a pixel
 * of slack, because a zoomed page never quite reaches a whole number.
 */
function edgesOf(node: HTMLElement, horizontal: boolean): Edges {
  const offset = Math.abs(horizontal ? node.scrollLeft : node.scrollTop)
  const room = horizontal ? node.scrollWidth - node.clientWidth : node.scrollHeight - node.clientHeight
  const start = offset > 1
  const end = room - offset > 1
  if (start) return end ? 'both' : 'start'
  return end ? 'end' : 'none'
}

/**
 * A scrolling box whose edges fade when there is more past them.
 *
 * Not a shadow, whatever the name says: the content itself thins out, so the
 * effect needs no colour and is right on any ground. An edge with nothing past
 * it does not fade, which is what makes the fade worth reading.
 *
 * `ScrollArea` is the other answer to the same problem and stays separate. It
 * replaces the platform's scrollbar; this keeps the platform's, or none, and
 * marks the edges. Use that for a log or a long panel, and this for a strip of
 * chips or a list inside a card.
 *
 * Before the first measurement nothing fades, so server-rendered content is
 * whole.
 *
 * @example
 * <ScrollShadow label="Filters" orientation="horizontal" hideScrollbar>
 *   <div className="flex gap-2">{tags}</div>
 * </ScrollShadow>
 */
export function ScrollShadow({
  children,
  label,
  orientation = 'vertical',
  size = 'md',
  hideScrollbar = false,
  className,
  ...rest
}: ScrollShadowProps) {
  warnBlankName('ScrollShadow', 'label', label, 'the region is a keyboard stop that announces nothing')

  const viewportRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState<Edges>('none')
  const horizontal = orientation === 'horizontal'

  const measure = useCallback(() => {
    if (viewportRef.current) setEdges(edgesOf(viewportRef.current, horizontal))
  }, [horizontal])

  useEffect(() => {
    measure()
    if (typeof ResizeObserver === 'undefined') return
    // Both boxes: the frame changes with the window, the content as items
    // arrive, and either one can start or end the overflow.
    const observer = new ResizeObserver(measure)
    if (viewportRef.current) observer.observe(viewportRef.current)
    if (contentRef.current) observer.observe(contentRef.current)
    return () => observer.disconnect()
  }, [measure])

  return (
    // The frame draws the focus ring, because the mask on the box inside would
    // cut it off.
    <div
      className={cn(
        'flex min-w-0 flex-col has-[>[data-scroll-shadow]:focus-visible]:outline-(length:--focus-w) has-[>[data-scroll-shadow]:focus-visible]:outline-offset-(--focus-off) has-[>[data-scroll-shadow]:focus-visible]:outline-(--focus) has-[>[data-scroll-shadow]:focus-visible]:outline-solid',
        className,
      )}
      {...rest}
    >
      <div
        ref={viewportRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        data-scroll-shadow=""
        data-fade={edges}
        onScroll={measure}
        className={cn(
          'relative min-h-0 rounded-[inherit] focus-visible:outline-none',
          SIZE[size],
          FADE,
          AXIS[orientation],
          hideScrollbar ? '[scrollbar-width:none]' : '[scrollbar-color:var(--control-edge)_transparent] [scrollbar-width:thin]',
        )}
      >
        <div ref={contentRef} className={horizontal ? 'w-max min-w-full' : undefined}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default ScrollShadow
