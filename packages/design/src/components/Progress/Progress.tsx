'use client'

import * as ProgressPrimitive from '@radix-ui/react-progress'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { MEASURE_TONE, measureProgress } from '../../lib/measure'
import { warnBlankName } from '../../lib/warn'
import type { StatusTone } from '../StatusDot/StatusDot'

export interface ProgressProps
  extends Omit<ComponentProps<typeof ProgressPrimitive.Root>, 'value' | 'max' | 'getValueLabel'> {
  /**
   * 0 to `max`, which is 100 unless you say otherwise. Omit (or pass `null`)
   * when the duration is genuinely unknown — the bar then sweeps instead of
   * filling, and Radix drops `aria-valuenow` so a screen reader is told
   * "indeterminate" rather than a number that is a guess.
   */
  value?: number | null
  /**
   * What `value` is measured against. 100 by default.
   *
   * The width is computed from it as well as announced from it. It used to be
   * only announced: `max` reached Radix through `...rest` while the width was
   * `value` clamped to 100, so `max={500}` with `value={100}` painted a full
   * bar and told a screen reader "100 of 500". A max that is not a positive
   * number is refused the way Radix refuses it — Radix warns, and both fall
   * back to 100 rather than drawing one picture and announcing another.
   */
  max?: number
  /** Names what is progressing. Required: a bare bar announces nothing. */
  label: string
  /**
   * Prints the label and the value above the bar. With no `value` the label
   * stands alone, so the row does not appear and disappear as an estimate comes
   * and goes.
   */
  showValue?: boolean
  /**
   * Writes the value out: "3 of 12 files". Printed under `showValue` and
   * announced either way. A percentage by default.
   */
  formatValue?: (value: number, max: number) => string
  /** 4 / 6 / 10px of track. */
  size?: 'sm' | 'md' | 'lg'
  /**
   * The state of the operation: `danger` for one that stopped, `success` for one
   * that is done. Say it in words as well, because the bar is announced without
   * its colour.
   */
  tone?: StatusTone
}

const SIZE = {
  sm: 'h-1 rounded-(--track-radius-sm,var(--radius-pill))',
  md: 'h-(--progress-h,0.375rem) rounded-(--track-radius,var(--radius-pill))',
  lg: 'h-(--progress-h-lg,0.625rem) rounded-(--track-radius-lg,var(--radius-pill))',
} as const

/**
 * A bar that fills, or sweeps when the end is unknown.
 *
 * Flat: one tint for the track and one solid colour for the fill, so the only
 * thing carrying the reading is the boundary between the two.
 *
 * @example
 * <Progress value={62} label="Uploading photos" showValue />
 * @example
 * <Progress label="Indexing" />
 */
export function Progress({
  value = null,
  max,
  label,
  showValue = false,
  formatValue,
  size = 'md',
  tone = 'neutral',
  className,
  ...rest
}: ProgressProps) {
  warnBlankName('Progress', 'label', label, 'the progressbar is announced with no name and its percentage describes nothing')
  const indeterminate = value === null || value === undefined
  // `max` is still forwarded raw below, so Radix prints its warning rather than
  // this component swallowing a bad prop quietly.
  const { bounded, ceiling, percent } = measureProgress(indeterminate ? 0 : value, max)
  const reading = formatValue ? formatValue(bounded, ceiling) : `${Math.round(percent)}%`

  return (
    <div className={cn('flex w-full flex-col gap-(--measure-gap,0.5rem)', className)}>
      {showValue && (
        <div className="flex items-baseline justify-between gap-4 mono-meta text-(length:--measure-text,11px) leading-(--measure-lh,inherit) [font-weight:var(--measure-weight,inherit)] text-(--measure-ink,var(--ink-3-aa))">
          <span>{label}</span>
          {!indeterminate && <span className="shrink-0 tabular-nums">{reading}</span>}
        </div>
      )}
      <ProgressPrimitive.Root
        value={indeterminate ? null : bounded}
        max={max}
        aria-label={label}
        getValueLabel={() => reading}
        className={cn(
          'relative w-full overflow-hidden bg-(--track-fill,var(--control-fill-hover))',
          SIZE[size],
          MEASURE_TONE[tone],
        )}
        {...rest}
      >
        {indeterminate ? (
          <span
            data-folio-animated
            // A quarter-width bar travelling the track. `transform` only, so it
            // runs on the compositor and never triggers layout. `rtl:-scale-x-100`
            // mirrors the whole motion rather than needing a second keyframe:
            // in a right-to-left document the sweep has to run the other way, or
            // it reads as progress running backwards.
            //
            // Nothing overrides it under `motion-reduce`, and that is the fix
            // rather than an omission: it used to become `w-full` at 40%
            // opacity, which is the shape of a FINISHED bar at rest, so a
            // reader who asked for less motion was told the operation was done.
            // Still, it is a quarter of the track at the inline start — the
            // same answer Spinner gives, where a ring that has stopped turning
            // still reads as unfinished because it is not a whole circle.
            className="absolute inset-y-0 start-0 w-1/4 rounded-[inherit] bg-current rtl:-scale-x-100 motion-safe:animate-[folio-sweep_1.4s_var(--ease)_infinite]"
          />
        ) : (
          <ProgressPrimitive.Indicator
            data-folio-animated
            // Width, not a translate. A `translateX(-N%)` fill has to be negated
            // in a right-to-left document, and an inline style cannot carry a
            // direction variant — so the bar grew from the wrong edge. Width
            // grows from the inline start on its own, in either direction.
            className="h-full origin-left rounded-[inherit] bg-current motion-safe:animate-[folio-fill-in_var(--fill-in,var(--duration-slow))_var(--ease)] rtl:origin-right transition-[width] duration-(--fill-move,var(--duration-slow)) ease-(--ease-out-expo)"
            style={{ width: `${percent}%` }}
          />
        )}
      </ProgressPrimitive.Root>
    </div>
  )
}

export default Progress
