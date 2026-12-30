import type { SegmentCodec } from '../../lib/segment-group'
import { dateToParts, isoDate, partsToDate } from '../../lib/segments'

/**
 * `Date` in and out of day, month and year.
 *
 * Shared with the date pickers, whose typed form is this same field inside a
 * different box.
 */
export const DATE_CODEC: SegmentCodec<Date> = {
  toParts: dateToParts,
  fromParts: partsToDate,
  toText: isoDate,
  start: () => dateToParts(new Date()),
}

/** Whether a date falls outside `min` and `max`, both inclusive and both by the day. */
export function isOutside(date: Date | null | undefined, min?: Date, max?: Date): boolean {
  if (!date) return false
  const day = isoDate(date)
  return (min !== undefined && day < isoDate(min)) || (max !== undefined && day > isoDate(max))
}
