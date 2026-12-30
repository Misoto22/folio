'use client'

import * as ProgressPrimitive from '@radix-ui/react-progress'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { MEASURE_TONE, measureProgress } from '../../lib/measure'
import { warnBlankName } from '../../lib/warn'
import type { StatusTone } from '../StatusDot/StatusDot'

export type ProgressCircleSize = 'sm' | 'md' | 'lg' | 'xl'

export interface ProgressCircleProps
  extends Omit<ComponentProps<typeof ProgressPrimitive.Root>, 'value' | 'max' | 'children' | 'getValueLabel'> {
  /**
   * 0 to `max`. Omit it, or pass `null`, when the end is unknown: a quarter arc
   * then turns, and a screen reader hears no number.
   */
  value?: number | null
  /** What `value` is measured against. 100 by default. */
  max?: number
  /** Names what is progressing. Required: a bare ring announces nothing. */
  label: string
  /**
   * 20 / 40 / 64 / 96px. `sm` sits in a line of text or a control and has no
   * room for a centre.
   */
  size?: ProgressCircleSize
  /** Prints the percentage in the middle. Needs a `value`, and `md` or larger. */
  showValue?: boolean
  /** The state of the operation. Say it in words as well. */
  tone?: StatusTone
  /**
   * Your own centre, in place of the percentage: "3/5", an icon. Hidden from
   * assistive tech, which already has the value.
   */
  children?: ReactNode
}

/** The box, and the type a centre is set in. */
const SIZE: Record<ProgressCircleSize, string> = {
  sm: 'size-5',
  md: 'size-10 text-[10px]',
  lg: 'size-16 text-[13px]',
  xl: 'size-24 text-lg',
}

/** Stroke in a 36-unit box, so the ring stays near 3 to 6px at every size. */
const STROKE: Record<ProgressCircleSize, number> = { sm: 5, md: 3.5, lg: 3, xl: 2.5 }

/**
 * Progress as a ring, for a place a bar has no width in: a tile, a table cell,
 * an upload thumbnail.
 *
 * The same value rules as `Progress`, from the same function, so the two never
 * disagree about the same operation. `Spinner` is the ring for a wait with no
 * number in it at all; reach for this one when a number is coming.
 *
 * The arc runs clockwise in every language. A clock does not mirror.
 *
 * @example
 * <ProgressCircle value={62} label="Uploading photos" size="lg" showValue />
 */
export function ProgressCircle({
  value = null,
  max,
  label,
  size = 'md',
  showValue = false,
  tone = 'neutral',
  children,
  className,
  ...rest
}: ProgressCircleProps) {
  warnBlankName('ProgressCircle', 'label', label, 'the ring is announced with no name and its percentage describes nothing')

  const indeterminate = value === null || value === undefined
  const { bounded, percent } = measureProgress(indeterminate ? 0 : value, max)
  const stroke = STROKE[size]
  const radius = (36 - stroke) / 2
  const arc = indeterminate ? 25 : percent
  const centre =
    size === 'sm' ? null : (children ?? (showValue && !indeterminate ? `${Math.round(percent)}%` : null))

  return (
    <ProgressPrimitive.Root
      value={indeterminate ? null : bounded}
      max={max}
      aria-label={label}
      className={cn('relative inline-grid shrink-0 place-items-center', SIZE[size], className)}
      {...rest}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        fill="none"
        strokeWidth={stroke}
        data-folio-animated={indeterminate ? '' : undefined}
        className={cn(
          // The arc starts at the top. The spin turns the whole drawing, so
          // where an unknown wait starts does not matter.
          'col-start-1 row-start-1 size-full',
          indeterminate ? 'motion-safe:animate-[folio-spin_1s_linear_infinite]' : '-rotate-90',
        )}
      >
        <circle cx="18" cy="18" r={radius} className="stroke-(--control-fill-hover)" />
        {arc > 0 && (
          // Left out at zero: a round cap on an empty dash still paints a dot.
          <circle
            cx="18"
            cy="18"
            r={radius}
            pathLength={100}
            strokeDasharray={`${arc} 100`}
            strokeLinecap={arc < 100 ? 'round' : 'butt'}
            className={cn(
              'stroke-current transition-[stroke-dasharray] duration-(--duration-slow) ease-(--ease-out-expo)',
              MEASURE_TONE[tone],
            )}
          />
        )}
      </svg>
      {centre !== null && (
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 inline-flex items-center justify-center font-(family-name:--label-font) font-medium leading-none tabular-nums text-(--ink)"
        >
          {centre}
        </span>
      )}
    </ProgressPrimitive.Root>
  )
}

export default ProgressCircle
