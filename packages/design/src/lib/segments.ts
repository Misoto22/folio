/**
 * The arithmetic behind a segmented field, with no React in it.
 *
 * `DateField` and `TimeField` are the same control over two different sets of
 * numbers: a row of small spin buttons, in the order the reader's locale writes
 * them. Everything that is only about the numbers and the order lives here, so
 * it can be tested without a DOM and cannot drift between the two.
 */

export type SegmentType = 'day' | 'month' | 'year' | 'hour' | 'minute' | 'second' | 'dayPeriod'

/** What has been filled in so far. A missing key is a segment still showing its placeholder. */
export type SegmentParts = Partial<Record<SegmentType, number>>

/** A part the reader can edit. */
export interface EditableSegment {
  type: SegmentType
  /** The locale's own word for this part — "month", "Monat", "月". */
  name: string
  /** Drawn while the segment is empty. */
  placeholder: string
  min: number
  max: number
  /** How far Page Up and Page Down travel. */
  page: number
  /** Whether stepping past one end arrives at the other. A year does not. */
  wraps: boolean
  /** Printed instead of digits, indexed by value. Only the day period has them. */
  words?: readonly string[]
}

/** Punctuation the locale puts between two parts. */
export interface LiteralSegment {
  type: 'literal'
  text: string
}

export type Segment = EditableSegment | LiteralSegment

export const isEditable = (segment: Segment): segment is EditableSegment =>
  segment.type !== 'literal'

/**
 * Digits, and the calendar they count in, pinned regardless of locale.
 *
 * A segment is typed into with 0–9 and stepped as a number, so what is printed
 * has to be the same digits; and a Buddhist or Hijri year in a box whose value
 * is a Gregorian `Date` would be a different year from the one stored.
 */
const PINNED = { calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC' } as const

/** Any strong right-to-left character. */
const RTL_LETTER = /[\u0590-\u08ff]/

/**
 * `dd`, `TT`, `jj`, `日` — the placeholder a reader of this locale expects.
 *
 * Alphabets repeat the first letter of the part's name to the width of the
 * number that replaces it, which is the convention native date inputs follow in
 * English, German, French, Spanish and Russian alike. Scripts with no notion of
 * an initial print the word.
 */
function placeholderFor(name: string, digits: number): string {
  const initial = name.charAt(0)
  return /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(initial)
    ? initial.toLowerCase().repeat(digits)
    : name
}

const PAGE: Record<SegmentType, number> = {
  day: 7,
  month: 2,
  year: 5,
  hour: 2,
  minute: 15,
  second: 15,
  dayPeriod: 1,
}

/** Turns an `Intl` pattern into segments, asking `limits` for each part's range. */
function segmentsFrom(
  locale: string,
  options: Intl.DateTimeFormatOptions,
  limits: Partial<Record<SegmentType, readonly [min: number, max: number]>>,
): Segment[] {
  const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' })
  const format = new Intl.DateTimeFormat(locale, { ...options, ...PINNED })
  const segments: Segment[] = []

  for (const part of format.formatToParts(new Date(0))) {
    const type = part.type as SegmentType
    const range = limits[type]
    if (!range) {
      segments.push({ type: 'literal', text: plainSpaces(part.value) })
      continue
    }
    const name = names.of(type) ?? type
    const [min, max] = range
    segments.push({
      type,
      name,
      min,
      max,
      page: PAGE[type],
      wraps: type !== 'year',
      placeholder: ['hour', 'minute', 'second', 'dayPeriod'].includes(type)
        ? '--'
        : placeholderFor(name, type === 'year' ? 4 : 2),
      words: type === 'dayPeriod' ? dayPeriods(locale) : undefined,
    })
  }
  return segments
}

/**
 * One kind of space, whichever engine did the formatting. Node puts a narrow
 * no-break space before AM and PM where Chrome puts a plain one, and that one
 * character is a hydration error on every server-rendered field.
 */
const plainSpaces = (text: string) => text.replace(/\p{Zs}/gu, ' ')

/** This locale's words for the two halves of the day. */
function dayPeriods(locale: string): readonly string[] {
  const format = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true, ...PINNED })
  return [9, 15].map((hour) =>
    plainSpaces(
      format
        .formatToParts(new Date(Date.UTC(2000, 0, 1, hour)))
        .find((part) => part.type === 'dayPeriod')?.value ?? (hour < 12 ? 'AM' : 'PM'),
    ),
  )
}

/** The parts of a date, in the order and with the separators `locale` uses. */
export function dateSegments(locale: string, minYear = 1, maxYear = 9999): Segment[] {
  return segmentsFrom(
    locale,
    { year: 'numeric', month: '2-digit', day: '2-digit' },
    { day: [1, 31], month: [1, 12], year: [minYear, maxYear] },
  )
}

export type TimeGranularity = 'hour' | 'minute' | 'second'

/**
 * The parts of a time of day.
 *
 * `hourCycle` is asked of the locale when it is not given, which is what makes
 * the day period appear for one reader and not for the next.
 */
export function timeSegments(
  locale: string,
  granularity: TimeGranularity = 'minute',
  hourCycle?: 12 | 24,
): Segment[] {
  const own = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12
  const twelve = hourCycle === undefined ? own === true : hourCycle === 12
  return segmentsFrom(
    locale,
    {
      hour: '2-digit',
      minute: granularity === 'hour' ? undefined : '2-digit',
      second: granularity === 'second' ? '2-digit' : undefined,
      hourCycle: twelve ? 'h12' : 'h23',
    },
    {
      hour: twelve ? [1, 12] : [0, 23],
      minute: [0, 59],
      second: [0, 59],
      dayPeriod: [0, 1],
    },
  )
}

/**
 * Which way the numbers run, and which way the whole field does.
 *
 * They differ. A time in Arabic is still written 12:30 left to right, with the
 * day period after it on the LEFT; a date in Arabic runs right to left, and
 * `Intl` says so by putting a right-to-left mark in the separators.
 */
export function segmentDirections(segments: readonly Segment[]): {
  field: 'ltr' | 'rtl'
  numbers: 'ltr' | 'rtl'
} {
  const numbers = segments.some(
    (segment) => !isEditable(segment) && segment.text.includes('\u200f'),
  )
    ? 'rtl'
    : 'ltr'
  const words = segments.some(
    (segment) => isEditable(segment) && segment.words?.some((word) => RTL_LETTER.test(word)),
  )
  return { field: words ? 'rtl' : numbers, numbers }
}

/** How a value is printed in its segment. */
export function printSegment(segment: EditableSegment, value: number): string {
  if (segment.words) return segment.words[value] ?? ''
  return segment.type === 'year' ? String(value) : String(value).padStart(2, '0')
}

/** One step along a segment, round the corner when the part is cyclic. */
export function stepSegment(segment: EditableSegment, value: number, delta: number): number {
  const { min, max, wraps } = segment
  const next = value + delta
  if (next >= min && next <= max) return next
  if (!wraps || value < min || value > max) return Math.min(max, Math.max(min, next))
  // A page that overshoots stops at the end first; only a step FROM the end
  // goes round. 28 plus a week is 31, and 31 plus a week is 1.
  if (delta > 0) return value === max ? min : max
  return value === min ? max : min
}

/** What typing one more digit does to a segment. */
export interface Typed {
  /** The digits now shown. */
  text: string
  /** The value those digits stand for, or undefined while they stand for none. */
  value?: number
  /** No further digit could belong to this part, so the reader is done with it. */
  complete: boolean
}

/**
 * Adds a digit to what has been typed into a segment.
 *
 * A digit that would overflow starts the part again rather than being refused:
 * a reader who typed 3 then 5 into a day meant 5, and a key that does nothing
 * looks broken.
 *
 * A year reports no value until it has four digits. Every other part is a real
 * answer after one, but "2" on the way to 2027 is the year 2, and handing that
 * to `onValueChange` would call the field out of range on every keystroke.
 */
export function typeDigit(segment: EditableSegment, typed: string, digit: string): Typed {
  const width = segment.type === 'year' ? 4 : 2
  const limit = segment.type === 'year' ? 9999 : segment.max
  let text = typed.length >= width ? digit : typed + digit
  if (Number(text) > limit) text = digit
  const value = Number(text)
  const full = text.length === width
  const real = value >= (segment.type === 'year' ? 1 : segment.min)
  return {
    text,
    value: real && (segment.type !== 'year' || full) ? value : undefined,
    complete: real && (full || value * 10 > limit),
  }
}

/**
 * The year a short one stands for: the century that puts it from eighty years
 * back to twenty ahead.
 *
 * "68" is nearly always a birth year and "30" nearly always a deadline, and
 * storing the year 68 is right for neither.
 */
export function expandYear(year: number, thisYear: number): number {
  if (year >= 100) return year
  const century = Math.floor(thisYear / 100) * 100
  const candidate = century + year
  if (candidate > thisYear + 20) return candidate - 100
  if (candidate <= thisYear - 80) return candidate + 100
  return candidate
}

/**
 * Reads a pasted date or time into parts.
 *
 * An ISO date is recognised by its leading four digits whatever the locale,
 * since that is how a machine writes one; anything else is read in the order
 * the field shows.
 */
export function readPasted(segments: readonly Segment[], text: string): SegmentParts | undefined {
  const editable = segments.filter(isEditable)
  const numbers = editable.filter((segment) => !segment.words)
  const found = text.match(/\d+/g)
  if (!found || found.length < numbers.length) return undefined

  const iso = /^\s*\d{4}-\d{1,2}-\d{1,2}/.test(text) && numbers.some(({ type }) => type === 'year')
  const order: SegmentType[] = iso ? ['year', 'month', 'day'] : numbers.map(({ type }) => type)

  const parts: SegmentParts = {}
  for (const [index, type] of order.entries()) {
    const value = Number(found[index])
    const segment = numbers.find((candidate) => candidate.type === type)
    if (!segment) return undefined
    parts[type] = value
    const ceiling = type === 'year' ? 9999 : segment.max
    const floor = type === 'year' ? 0 : segment.min
    if (value > ceiling || value < floor) {
      // 14:30 pasted into a twelve-hour field is a time, not a mistake.
      if (type === 'hour' && value <= 23) continue
      return undefined
    }
  }

  const period = editable.find((segment) => segment.words)
  if (period && parts.hour !== undefined) {
    const word = period.words?.findIndex((candidate) =>
      text.toLowerCase().includes(candidate.toLowerCase()),
    )
    if (word !== undefined && word >= 0 && parts.hour >= 1 && parts.hour <= 12) {
      parts.dayPeriod = word
    } else {
      parts.dayPeriod = parts.hour >= 12 ? 1 : 0
      parts.hour = parts.hour % 12 || 12
    }
  }
  return parts
}

/** Days in a month, counting February as 29 until a year says otherwise. */
export function daysInMonth(month: number | undefined, year: number | undefined): number {
  if (month === undefined) return 31
  const date = new Date(2000, 0, 1)
  date.setFullYear(year ?? 2000, month, 0)
  return date.getDate()
}

/** `Date` from parts, or undefined until all three are there. The 31st of a short month is its last day. */
export function partsToDate({ day, month, year }: SegmentParts): Date | undefined {
  if (day === undefined || month === undefined || year === undefined) return undefined
  const date = new Date(2000, 0, 1)
  // Not the constructor: it reads a year below 100 as nineteen-something.
  date.setFullYear(year, month - 1, Math.min(day, daysInMonth(month, year)))
  return date
}

export const dateToParts = (date: Date): SegmentParts => ({
  day: date.getDate(),
  month: date.getMonth() + 1,
  year: date.getFullYear(),
})

const pad = (value: number, width = 2) => String(value).padStart(width, '0')

/**
 * `yyyy-mm-dd` in LOCAL time — what a form submits, and how two dates compare.
 *
 * Not `toISOString`: that converts to UTC, which is yesterday for anyone east
 * of Greenwich who picked a day at midnight.
 */
export const isoDate = (date: Date): string =>
  `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** `HH:mm` or `HH:mm:ss`, or undefined until every part shown is filled. */
export function partsToTime(parts: SegmentParts, segments: readonly Segment[]): string | undefined {
  if (segments.some((segment) => isEditable(segment) && parts[segment.type] === undefined)) {
    return undefined
  }
  const { hour = 0, minute = 0, second, dayPeriod } = parts
  const full = dayPeriod === undefined ? hour : (hour % 12) + dayPeriod * 12
  const base = `${pad(full)}:${pad(minute)}`
  return segments.some(({ type }) => type === 'second') ? `${base}:${pad(second ?? 0)}` : base
}

/** Parts from `HH:mm[:ss]`; empty for anything that is not a time of day. */
export function timeToParts(time: string, segments: readonly Segment[]): SegmentParts {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(time.trim())
  if (!match) return {}
  const [hour, minute, second] = [match[1], match[2], match[3] ?? 0].map(Number) as [number, number, number]
  if (hour > 23 || minute > 59 || second > 59) return {}
  const has = (type: SegmentType) => segments.some((segment) => segment.type === type)
  const twelve = has('dayPeriod')
  return {
    hour: twelve ? hour % 12 || 12 : hour,
    ...(has('minute') && { minute }),
    ...(has('second') && { second }),
    ...(twelve && { dayPeriod: hour < 12 ? 0 : 1 }),
  }
}
