import type { ComponentProps } from 'react'
import { Label, type YAxis } from 'recharts'

/**
 * The name of what an axis measures, drawn beside it.
 *
 * The most-skipped part of a chart and one of the cheapest to get right: an
 * axis reading 0 · 100 · 200 says nothing about whether those are people,
 * milliseconds or dollars, and the reader is left inferring it from the title —
 * if there is one. Every serious charting system has this and most component
 * libraries leave it to the call site.
 *
 * Not always needed, which is why it is a prop rather than a requirement: when
 * the series' own label already carries the unit ("Load time (ms)"), a second
 * copy on the axis is noise. The rule is that the unit appears once.
 *
 * Each returns the props that make room for the name as well as the name. Left
 * to itself the axis reserves space for its numbers alone and the two are set on
 * top of each other: Recharts can measure a label, but it looks before the label
 * is on the page and does not look again.
 */
const NAME = {
  className: 'fill-(--chart-axis) text-[11px]',
  style: { textAnchor: 'middle' as const },
}

/** The numbers keep the axis's usual thirty pixels; the name gets a line below them. */
export function xAxisName(label: string | undefined) {
  if (!label) return undefined
  return { height: 46, label: { ...NAME, value: label, position: 'insideBottom' as const, offset: 2 } }
}

/** The column a sideways name stands in. */
const NAME_COLUMN = 16

type YAxisProps = ComponentProps<typeof YAxis>

/**
 * The axis is as wide as its widest number plus `tickMargin`, so the column is
 * asked for as margin and the numbers are moved back across it. A `tick` that is
 * a renderer places its own text and is left alone.
 */
export function yAxisName(
  label: string | undefined,
  { tickMargin = 0, tick, orientation }: Pick<YAxisProps, 'tickMargin' | 'tick' | 'orientation'>,
) {
  if (!label) return undefined
  const isRight = orientation === 'right'
  const isPlainTick = tick === undefined || tick === true || (typeof tick === 'object' && !('type' in tick))

  return {
    ...(isPlainTick && {
      tickMargin: Number(tickMargin) + NAME_COLUMN,
      tick: { ...(typeof tick === 'object' && tick), dx: isRight ? -NAME_COLUMN : NAME_COLUMN },
    }),
    // A child and not the `label` prop. Recharts sometimes measures the prop, and
    // would then reserve the same column a second time.
    children: (
      <Label
        {...NAME}
        value={label}
        // Bottom to top, which is the convention every print and screen tradition
        // shares — and the only orientation that does not force the reader to tilt
        // their head the wrong way.
        angle={-90}
        position={isRight ? 'insideRight' : 'insideLeft'}
        offset={0}
      />
    ),
  }
}
