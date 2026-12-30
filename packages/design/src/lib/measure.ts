/**
 * A reading against its range, resolved once for every component that draws one.
 *
 * `Progress` and `ProgressCircle` both hand `max` to Radix and both compute a
 * length from it. The fallback has to be the one Radix applies, or the picture
 * and the announcement come off two different numbers.
 */
export interface Measure {
  /** The value, held inside the range. */
  bounded: number
  /** The top of the range that is actually in force. */
  ceiling: number
  /** How far along the range the value sits, 0 to 100. */
  percent: number
}

/** Holds a value inside `0..max`, falling back to 100 for a max that is not a positive number. */
export function measureProgress(value: number, max?: number): Measure {
  const ceiling = typeof max === 'number' && !Number.isNaN(max) && max > 0 ? max : 100
  const bounded = Math.min(ceiling, Math.max(0, value))
  return { bounded, ceiling, percent: (bounded / ceiling) * 100 }
}

/**
 * What a filled mark is drawn in, by status.
 *
 * `neutral` is the accent, which is ink on the White Reset. The other three are
 * the system's only chroma and stand for a state, so whatever they mean has to
 * be said in words too.
 */
export const MEASURE_TONE = {
  neutral: 'text-(--accent)',
  success: 'text-(--ok)',
  warning: 'text-(--warn)',
  danger: 'text-(--danger-ink)',
} as const
