import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { MEASURE_TONE } from '../../lib/measure'
import { warnBlankName } from '../../lib/warn'
import type { StatusTone } from '../StatusDot/StatusDot'

export interface MeterThreshold {
  /** The lowest value this band covers. It runs until the next one starts. */
  from: number
  /** What the fill is drawn in across the band. */
  tone: StatusTone
  /**
   * The band in words: "Nearly full". Printed beside the value and announced
   * with it, because a colour on a bar reaches nobody who cannot see it.
   */
  label?: string
}

export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The reading. Held inside `min` and `max`. */
  value: number
  /** The bottom of the range. */
  min?: number
  /** The top of the range. */
  max?: number
  /** Names what is being measured. Printed above the track unless `hideLabel`. */
  label: string
  /** Drops the row above the track. The name, value and band are still announced. */
  hideLabel?: boolean
  /**
   * The bands that decide the tone, in any order. The one with the highest
   * `from` at or below `value` wins; below all of them the fill is neutral.
   *
   * Which end is bad is yours to say: a disk warns as it fills, a battery as it
   * empties.
   */
  thresholds?: MeterThreshold[]
  /**
   * Writes the reading out: "82 GB of 100 GB". Printed and announced. A
   * percentage of the range by default, which is seldom the number a reader
   * can act on.
   */
  formatValue?: (value: number, max: number) => string
  /** 4 / 8 / 12px of track. */
  size?: 'sm' | 'md' | 'lg'
}

const SIZE = {
  sm: 'h-1 rounded-(--track-radius-sm,var(--radius-pill))',
  md: 'h-2 rounded-(--track-radius,var(--radius-pill))',
  lg: 'h-3 rounded-(--track-radius-lg,var(--radius-pill))',
} as const

/** The band a value falls in, or undefined below every one of them. */
function bandFor(value: number, thresholds: MeterThreshold[]): MeterThreshold | undefined {
  return thresholds
    .filter((band) => band.from <= value)
    .reduce<MeterThreshold | undefined>((best, band) => (!best || band.from > best.from ? band : best), undefined)
}

/**
 * A level inside a known range: disk used, seats taken, battery left.
 *
 * Not `Progress`. Progress is an operation on its way to done, and a full bar
 * is good news; a meter is a standing measurement that never finishes, and full
 * may be the problem. They look alike and are announced differently, so the
 * role has to match the thing.
 *
 * Give each threshold a `label`. The tone is a second carrier of the state, and
 * the words are the first.
 *
 * @example
 * <Meter
 *   label="Storage"
 *   value={82}
 *   formatValue={(v, max) => `${v} GB of ${max} GB`}
 *   thresholds={[{ from: 80, tone: 'warning', label: 'Nearly full' }]}
 * />
 */
export function Meter({
  value,
  min = 0,
  max = 100,
  label,
  hideLabel = false,
  thresholds = [],
  formatValue,
  size = 'md',
  className,
  ...rest
}: MeterProps) {
  warnBlankName('Meter', 'label', label, 'the meter is announced with no name and its number measures nothing')

  // A range that runs backwards or nowhere has no length to draw, so the track
  // stays empty rather than dividing by zero.
  const span = max - min
  const bounded = span > 0 ? Math.min(max, Math.max(min, value)) : min
  const percent = span > 0 ? ((bounded - min) / span) * 100 : 0
  const band = bandFor(bounded, thresholds)
  const reading = formatValue ? formatValue(bounded, max) : `${Math.round(percent)}%`

  return (
    <div className={cn('flex w-full flex-col gap-(--measure-gap,0.5rem)', className)} {...rest}>
      {!hideLabel && (
        // Hidden from assistive tech: the meter below says all three.
        <div aria-hidden="true" className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm [font-weight:var(--measure-weight,inherit)]">
          <span className="text-(--ink)">{label}</span>
          <span className="tabular-nums text-(--measure-ink,var(--ink-2))">
            {band?.label && <span className={cn('me-2 font-medium', MEASURE_TONE[band.tone])}>{band.label}</span>}
            {reading}
          </span>
        </div>
      )}
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={bounded}
        aria-valuetext={band?.label ? `${reading}, ${band.label}` : reading}
        className={cn('relative w-full overflow-hidden bg-(--track-fill,var(--control-fill-hover))', SIZE[size])}
      >
        <div
          data-folio-animated
          className={cn(
            'origin-left rtl:origin-right motion-safe:animate-[folio-fill-in_var(--fill-in,var(--duration-slow))_var(--ease)]',
            'h-full rounded-[inherit] bg-current transition-[width] duration-(--fill-move,var(--duration-slow)) ease-(--ease-out-expo)',
            MEASURE_TONE[band?.tone ?? 'neutral'],
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

export default Meter
