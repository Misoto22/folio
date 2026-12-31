'use client'

import { useMemo, type ReactNode } from 'react'
import { isInvalid } from '../../lib/control'
import { SegmentBox, SegmentGroup, type SegmentCodec } from '../../lib/segment-group'
import { partsToTime, timeSegments, timeToParts, type TimeGranularity } from '../../lib/segments'
import { useHeldValue } from '../../lib/use-held-value'
import { useLocale } from '../../lib/use-locale'
import { useFieldControl } from '../Field/field-control'

export type { TimeGranularity }

export interface TimeFieldProps {
  /**
   * The time as `HH:mm`, or `HH:mm:ss` — always the twenty-four-hour clock,
   * whatever the reader sees. The same string `<input type="time">` uses, and
   * for the same reason: a time of day has no date and no zone, and a `Date`
   * would have to invent both. `null` is held empty; `undefined` leaves the
   * field to keep its own.
   */
  value?: string | null
  defaultValue?: string
  /** Fires when a whole time is reached, and with `undefined` when one is taken apart again. */
  onValueChange?: (value: string | undefined) => void
  /**
   * Names the group of segments. Inside a `Field` with a label that label is
   * used instead, and this may be left off.
   */
  label?: string
  /** The smallest part shown. */
  granularity?: TimeGranularity
  /**
   * Twelve hours with a day period, or twenty-four without. The locale decides
   * when this is left off, which is nearly always right: set it for a
   * timetable or a log, where one form is the convention whoever is reading.
   */
  hourCycle?: 12 | 24
  /**
   * Decides the separators and the day period's words, as a BCP 47 tag.
   * Defaults to the reader's own; see `DateField` for why a server-rendered
   * page should pass it.
   */
  locale?: string
  /** The earliest time accepted, as `HH:mm`. An earlier one is marked invalid, not moved. */
  min?: string
  /** The latest time accepted. A `max` before `min` is a span across midnight, so 22:00 to 06:00 works. */
  max?: string
  disabled?: boolean
  /** Still focusable and still submitted; only the editing is off. */
  readOnly?: boolean
  required?: boolean
  /** Paints the edge with `--danger` and marks every segment `aria-invalid`. */
  invalid?: boolean
  autoFocus?: boolean
  /** Submits the time in a form, empty until it is whole. */
  name?: string
  /** Ties the submitted value to a form elsewhere on the page, by its id. */
  form?: string
  /** Something ahead of the segments, inside the box — an icon, usually. */
  prefix?: ReactNode
  /** Something at the end of the box — a time zone, a unit. */
  suffix?: ReactNode
  className?: string
  /** The FIRST segment's id, so clicking the label starts the time. A `Field` sets it. */
  id?: string
  /** Ids of the copy describing the control. A `Field` sets it from hint, error and description. */
  'aria-describedby'?: string
  /** The spelling a form library sets; read alongside `invalid`. A `Field` sets it from `error`. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /** Announced on every segment. A `Field` sets it from `required`. */
  'aria-required'?: boolean | 'true' | 'false'
}

const clock = (time: string) => (time.length === 5 ? `${time}:00` : time)

/** Whether a time falls outside the span, which may run across midnight. */
function isOutside(time: string | null | undefined, min = '00:00', max = '23:59:59'): boolean {
  if (!time) return false
  const [at, from, to] = [clock(time), clock(min), clock(max)]
  return from <= to ? at < from || at > to : at < from && at > to
}

/**
 * A time of day, typed part by part.
 *
 * The same field as `DateField` with hours in it: spin buttons in the locale's
 * order, filled by digits and stepped by the arrows. Whether there is an AM and
 * a PM is the reader's convention rather than the caller's, and the value is
 * the same twenty-four-hour string either way.
 *
 * Reach for a `Select` instead when only some times exist — half-hour
 * appointments are a list, and a field that accepts 10:17 and then refuses it
 * has asked the wrong question.
 *
 * @example
 * <Field label="Starts"><TimeField defaultValue="09:30" /></Field>
 */
export function TimeField({
  value,
  defaultValue,
  onValueChange,
  label,
  granularity = 'minute',
  hourCycle,
  locale,
  min,
  max,
  disabled = false,
  readOnly = false,
  required = false,
  invalid,
  autoFocus,
  name,
  form,
  prefix,
  suffix,
  className,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
}: TimeFieldProps) {
  const tag = useLocale(locale)
  const field = useFieldControl()
  const segments = useMemo(
    () => timeSegments(tag, granularity, hourCycle),
    [tag, granularity, hourCycle],
  )
  const codec = useMemo<SegmentCodec<string>>(
    () => ({
      toParts: (time) => timeToParts(time, segments),
      fromParts: (parts) => partsToTime(parts, segments),
      // Through the parts, so "9:30" and "09:30" are one time and not a change.
      toText: (time) => partsToTime(timeToParts(time, segments), segments) ?? '',
      // The hour it is, on the hour: nobody sets an alarm for 9:47 on purpose.
      start: () => timeToParts(`${new Date().getHours()}:00:00`, segments),
    }),
    [segments],
  )

  const [current, hold] = useHeldValue(value, defaultValue, codec.toText)
  const bad =
    isInvalid(invalid, ariaInvalid) ||
    (current !== undefined && isOutside(codec.toText(current), min, max))

  return (
    <SegmentBox invalid={bad} disabled={disabled} className={className}>
      {prefix}
      <SegmentGroup
        segments={segments}
        codec={codec}
        value={current}
        onValueChange={(next) => {
          hold(next)
          onValueChange?.(next)
        }}
        id={id}
        label={label}
        labelledBy={field?.labelId}
        describedBy={describedBy}
        required={required || ariaRequired === true || ariaRequired === 'true'}
        invalid={bad}
        disabled={disabled}
        readOnly={readOnly}
        autoFocus={autoFocus}
        name={name}
        form={form}
      />
      {suffix !== undefined && <span className="ms-auto flex items-center">{suffix}</span>}
    </SegmentBox>
  )
}

export default TimeField
