'use client'

import { useMemo, type ReactNode } from 'react'
import { isInvalid } from '../../lib/control'
import { SegmentBox, SegmentGroup } from '../../lib/segment-group'
import { dateSegments } from '../../lib/segments'
import { useHeldValue } from '../../lib/use-held-value'
import { useLocale } from '../../lib/use-locale'
import { useFieldControl } from '../Field/field-control'
import { DATE_CODEC, isOutside } from './date-codec'

export interface DateFieldProps {
  /**
   * The date, when the caller holds it. Pass `null` for "held, and empty" —
   * `undefined` leaves the field to keep its own value.
   */
  value?: Date | null
  defaultValue?: Date
  /**
   * Fires when a whole date is reached, and with `undefined` when one is taken
   * apart again. A half-typed date is not reported: a day and a month are
   * progress, not an answer.
   */
  onValueChange?: (value: Date | undefined) => void
  /**
   * Names the group of segments. Inside a `Field` with a label that label is
   * used instead, and this may be left off.
   */
  label?: string
  /**
   * Decides the order of the parts, the separators and the placeholders, as a
   * BCP 47 tag. Defaults to the reader's own. Pass it on a server-rendered page
   * that knows the language: the server cannot ask a browser, so without it the
   * first paint is `en-US` and the order may change under the reader.
   */
  locale?: string
  /** The earliest day accepted. An earlier one is drawn and announced as invalid, not silently moved. */
  min?: Date
  /** The latest day accepted. */
  max?: Date
  disabled?: boolean
  /** Still focusable and still submitted; only the editing is off. */
  readOnly?: boolean
  required?: boolean
  /** Paints the edge with `--danger` and marks every segment `aria-invalid`. */
  invalid?: boolean
  autoFocus?: boolean
  /** Submits the date in a form as `yyyy-mm-dd`, empty until it is whole. */
  name?: string
  /** Ties the submitted value to a form elsewhere on the page, by its id. */
  form?: string
  /** Something ahead of the segments, inside the box — an icon, usually. */
  prefix?: ReactNode
  /** Something at the end of the box. */
  suffix?: ReactNode
  className?: string
  /** The FIRST segment's id, so clicking the label starts the date. A `Field` sets it. */
  id?: string
  /** Ids of the copy describing the control. A `Field` sets it from hint, error and description. */
  'aria-describedby'?: string
  /** The spelling a form library sets; read alongside `invalid`. A `Field` sets it from `error`. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /** Announced on every segment. A `Field` sets it from `required`. */
  'aria-required'?: boolean | 'true' | 'false'
}

/**
 * A date typed part by part.
 *
 * The day, the month and the year are three small spin buttons in the order the
 * reader's own locale writes them, so there is no format to guess and nothing
 * to parse: 03/04 cannot be misread when the field has already said which box
 * is the month. Digits fill a part and move on to the next one; the arrows step
 * it.
 *
 * Reach for this when the reader already KNOWS the date — a birthday, an expiry
 * printed on a card. Reach for `DatePicker` when they are choosing one, because
 * "the Friday after next" is a question about a calendar. A `DatePicker` with
 * `editable` is both.
 *
 * A date outside `min` and `max` is reported as it stands and marked invalid,
 * the way a native date input does it. Moving it into range would hand back a
 * day the reader never typed.
 *
 * @example
 * <Field label="Date of birth"><DateField name="dob" max={new Date()} /></Field>
 */
export function DateField({
  value,
  defaultValue,
  onValueChange,
  label,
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
}: DateFieldProps) {
  const tag = useLocale(locale)
  const field = useFieldControl()
  const minYear = min?.getFullYear()
  const maxYear = max?.getFullYear()
  const segments = useMemo(() => dateSegments(tag, minYear, maxYear), [tag, minYear, maxYear])

  const [current, hold] = useHeldValue(value, defaultValue, DATE_CODEC.toText)
  const bad = isInvalid(invalid, ariaInvalid) || isOutside(current, min, max)

  return (
    <SegmentBox invalid={bad} disabled={disabled} className={className}>
      {prefix}
      <SegmentGroup
        segments={segments}
        codec={DATE_CODEC}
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

export default DateField
