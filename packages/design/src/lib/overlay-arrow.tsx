import type { ComponentProps } from 'react'
import { cn } from './cn'

/**
 * The pointer between an anchored panel and what it is anchored to.
 *
 * Drawn here rather than taken from Radix's default polygon, which is a solid
 * triangle with no edge: on a panel that is only separated from the page by its
 * border, a borderless arrow reads as a chip knocked out of it. The one-pixel
 * pull tucks its base over the panel's own border so no line crosses the join.
 */
export function OverlayArrow({ className, ...rest }: ComponentProps<'svg'>) {
  return (
    <svg
      {...rest}
      width={14}
      height={7}
      viewBox="0 0 14 7"
      aria-hidden
      className={cn('-translate-y-px', className)}
    >
      <path d="M0 0L7 6.5L14 0" stroke="currentColor" strokeWidth={1} />
    </svg>
  )
}
