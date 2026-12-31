import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Sweeps a light across this one shape. For a shape that waits alone, in a
   * card or a cell already on the page. A page of them breathes together in a
   * `SkeletonPage` instead, or twenty lights cross it at once.
   */
  shimmer?: boolean
}

/**
 * The fill every skeleton part is drawn from: `--control-fill`, at the height of
 * one line until something says otherwise.
 *
 * Translucent ink rather than a surface colour, so the shape shows on paper, in
 * a card and on a filled panel alike. Drawn in `--stone` it vanished on stone.
 *
 * Not a shimmer unless asked. A shimmer sweeps a highlight across the shape,
 * and a page of them sweeps in a dozen places at once, which draws the eye to
 * the parts that have nothing to say. The whole page breathes together instead —
 * see `SkeletonPage`, which owns the single pulse.
 *
 * `h-3` is a default rather than a design. A `<div>` is already full width, so
 * height was the one dimension a caller could omit and get nothing for — a
 * bare `<Skeleton />` was a zero-height box, which is not a small skeleton but
 * an absent one. Twelve pixels is the height `SkeletonLine` already chose, and
 * any class the caller passes replaces it.
 *
 * @example
 * <Skeleton className="h-3 w-40 rounded-(--radius-pill)" />
 */
export function Skeleton({ shimmer = false, className, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'h-3 rounded-(--skeleton-radius,0px) bg-(--skeleton-fill,var(--control-fill))',
        shimmer &&
          "relative overflow-hidden after:absolute after:inset-0 after:-translate-x-full rtl:after:translate-x-full after:bg-linear-to-r after:from-transparent after:via-(--skeleton-light,var(--control-fill-hover)) after:to-transparent after:content-[''] motion-safe:after:animate-[folio-shimmer_2s_linear_infinite] rtl:after:[--shimmer-way:-1]",
        className,
      )}
      {...rest}
    />
  )
}

/** A line of type. Height is the line's; width is how far it runs. */
export function SkeletonLine({ className, ...rest }: SkeletonProps) {
  return <Skeleton className={cn('h-3 rounded-(--radius-pill)', className)} {...rest} />
}

/** A block: an image mount, a plate, a chart. */
export function SkeletonBlock({ className, ...rest }: SkeletonProps) {
  return <Skeleton className={cn('rounded-(--radius-inner)', className)} {...rest} />
}

/** A circle: an avatar, a marker. */
export function SkeletonCircle({ className, ...rest }: SkeletonProps) {
  return <Skeleton className={cn('size-9 rounded-full', className)} {...rest} />
}

export interface SkeletonTextProps extends SkeletonProps {
  /** How many lines of prose to stand in for. */
  lines?: number
}

/**
 * A paragraph.
 *
 * The last line is short, because real prose ends mid-measure. A block of equal
 * full-width bars reads as a table, and the reader then flinches when a
 * paragraph arrives instead.
 */
export function SkeletonText({ lines = 3, className, ...rest }: SkeletonTextProps) {
  return (
    <div className={cn('flex flex-col gap-2.5', className)} {...rest}>
      {Array.from({ length: lines }, (_, index) => (
        <SkeletonLine key={index} className={index === lines - 1 ? 'w-[62%]' : 'w-full'} />
      ))}
    </div>
  )
}

export interface SkeletonPageProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * What is loading, in words. Announced once; the shapes themselves are
   * `aria-hidden`, so this sentence is the entire experience for a screen
   * reader and "Loading" alone tells it nothing.
   */
  label: string
  children: ReactNode
}

/**
 * The frame a skeleton sits in: the live region, and the single pulse.
 *
 * One `animate-pulse` on the wrapper rather than one per part, so the page
 * breathes together instead of shimmering out of phase — twenty independently
 * animated bars is a visual noise floor, not a loading state.
 *
 * A skeleton whose shape does not match what replaces it is worse than none: it
 * promises a layout and then the page jumps out from under the reader. Compose
 * the parts to match the real thing, and change both together.
 *
 * @example
 * <SkeletonPage label="Loading projects">
 *   <SkeletonLine className="h-2.5 w-28" />
 *   <SkeletonBlock className="mt-6 h-40" />
 * </SkeletonPage>
 */
export function SkeletonPage({ label, children, className, ...rest }: SkeletonPageProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      data-folio-animated
      className={cn('animate-pulse motion-reduce:animate-none', className)}
      {...rest}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

export default Skeleton
