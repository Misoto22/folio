'use client'

import { useMemo, useState } from 'react'
import { dateMatchModifiers, type DateRange } from 'react-day-picker'
import { isInvalid } from '../../lib/control'
import { SegmentGroup } from '../../lib/segment-group'
import { dateSegments, isoDate } from '../../lib/segments'
import { useHeldValue } from '../../lib/use-held-value'
import { useLocale } from '../../lib/use-locale'
import { Calendar, type CalendarLabels, type CalendarProps } from '../Calendar/Calendar'
import { DATE_CODEC, isOutside } from '../DateField/date-codec'
import { useFieldControl } from '../Field/field-control'
import { PickerShell, useWideScreen } from './internal/picker-shell'

export type { DateRange }

/** A named shortcut in the rail beside the calendar. */
export interface DatePreset<T> {
  label: string
  /** Computed when clicked, not when rendered — "today" must mean today. */
  value: () => T
}

/** `n` days back from today, inclusive of today. */
const daysAgo = (n: number): DateRange => {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (n - 1))
  return { from, to }
}

/**
 * The shortcuts a range picker is asked for on nearly every screen it appears
 * on, so they ship rather than being rebuilt per dashboard.
 *
 * Computed on click: a preset list built at render time freezes "today" at
 * whenever the page loaded, which is wrong for anything left open overnight.
 */
export const RANGE_PRESETS: DatePreset<DateRange>[] = [
  { label: 'Last 7 days', value: () => daysAgo(7) },
  { label: 'Last 30 days', value: () => daysAgo(30) },
  { label: 'Last 90 days', value: () => daysAgo(90) },
  { label: 'Last 12 months', value: () => daysAgo(365) },
  {
    label: 'Month to date',
    value: () => {
      const to = new Date()
      return { from: new Date(to.getFullYear(), to.getMonth(), 1), to }
    },
  },
  {
    label: 'Year to date',
    value: () => {
      const to = new Date()
      return { from: new Date(to.getFullYear(), 0, 1), to }
    },
  },
]

/** The single-date equivalent. */
export const DATE_PRESETS: DatePreset<Date>[] = [
  { label: 'Today', value: () => new Date() },
  {
    label: 'Tomorrow',
    value: () => {
      const date = new Date()
      date.setDate(date.getDate() + 1)
      return date
    },
  },
  {
    label: 'In a week',
    value: () => {
      const date = new Date()
      date.setDate(date.getDate() + 7)
      return date
    },
  },
  {
    label: 'In a month',
    value: () => {
      const date = new Date()
      date.setMonth(date.getMonth() + 1)
      return date
    },
  },
]

/**
 * The rail of shortcuts.
 *
 * A `<nav>`-less list of plain buttons rather than a menu: they set the same
 * value the grid beside them sets, so they are part of one control and should
 * Tab in the same pass rather than opening something.
 *
 * Setting the same value means being refused for the same reasons: a shortcut
 * that commits a date the grid beside it will not accept hands the caller back
 * a value the control itself calls invalid. `blocked` is asked at render, so the
 * button is visibly unavailable rather than silently inert, and again on click,
 * because the value is computed then — "today" has to mean today.
 *
 * The one that matches what is chosen says so. "Last 30 days" and the two dates
 * it stands for are the same answer, and the name is the half worth reading.
 */
function PresetRail<T>({
  presets,
  onPick,
  label,
  blocked,
  chosen,
}: {
  presets: DatePreset<T>[]
  onPick: (value: T) => void
  label: string
  blocked: (value: T) => boolean
  chosen: (value: T) => boolean
}) {
  return (
    // No width of its own when it is stacked: the month below decides how wide
    // the panel is, and the shortcuts wrap inside that.
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 flex-col gap-0.5 border-b border-(--rule) p-2 sm:border-b-0 sm:border-e max-sm:w-0 max-sm:min-w-full max-sm:flex-row max-sm:flex-wrap"
    >
      {presets.map((preset) => (
        <button
          key={preset.label}
          type="button"
          aria-pressed={chosen(preset.value())}
          disabled={blocked(preset.value())}
          onClick={() => {
            const next = preset.value()
            if (blocked(next)) return
            onPick(next)
          }}
          className="rounded-(--radius-sm) px-2.5 py-1.5 text-start text-[13px] text-(--ink-2) transition-colors duration-(--duration-fast) hover:bg-(--stone) hover:text-(--ink) aria-pressed:bg-(--accent-muted) aria-pressed:text-(--ink) disabled:opacity-(--disabled-opacity) disabled:pointer-events-none pointer-coarse:min-h-11"
        >
          {preset.label}
        </button>
      ))}
    </div>
  )
}

/** What the two pickers share. The one difference between them is the value. */
interface PickerProps {
  placeholder?: string
  disabled?: boolean
  /** How the chosen date is printed on the trigger. Left off, the locale's own medium form. */
  format?: (date: Date) => string
  /**
   * Lets the date be typed as well as picked.
   *
   * The control becomes a `DateField` with the calendar behind a button at its
   * end, so a reader who knows the date types eight digits and one who does not
   * opens the month. `format` and `placeholder` have no part in it: the field
   * prints the locale's own numeric form and its own placeholders.
   */
  editable?: boolean
  /** A button that empties the control, there only while it holds something. */
  clearable?: boolean
  /** Names the clear button, which is an icon. */
  clearLabel?: string
  /** Names the button that opens the calendar when the control is `editable`. */
  openLabel?: string
  /** The earliest day that can be chosen. The calendar stops there as well. */
  min?: Date
  /** The latest day that can be chosen. */
  max?: Date
  /**
   * The month the calendar opens on while nothing is chosen — a likely year for
   * a birthday, the start of next term for a booking. A chosen date wins.
   */
  defaultMonth?: Date
  /**
   * The language of the whole control: the printed date, the order of the typed
   * parts, the month names and the first day of the week. A locale object from
   * `react-day-picker/locale`. Left off, dates follow the reader's own locale
   * and the calendar is English.
   */
  locale?: CalendarProps['locale']
  /** The words of the calendar's month and year picker, which `locale` cannot supply. */
  calendarLabels?: CalendarLabels
  className?: string
  /** The TRIGGER's id — the element a label points at. A `Field` sets it. */
  id?: string
  /** Ids of the copy describing the control. A `Field` sets it from hint, error and description. */
  'aria-describedby'?: string
  /** Announced on the trigger. A `Field` sets it from `error`. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /** Announced when `editable`, on each part. The closed trigger is a button, a role with nowhere to put it. */
  'aria-required'?: boolean | 'true' | 'false'
}

export interface DatePickerProps extends PickerProps {
  /** The date, when the caller holds it. `null` is held and empty. */
  value?: Date | null
  defaultValue?: Date
  onValueChange?: (value: Date | undefined) => void
  /**
   * Names the control. Required — the trigger's text is a value, not a label.
   *
   * Announced together with the printed date rather than instead of it, so
   * `format` reaches a screen reader as well as the screen. Inside a `Field`
   * with a label, that label names the trigger and this one is not repeated.
   */
  label: string
  /**
   * Days the reader may not choose.
   *
   * Reaches the calendar AND the shortcut rail: a preset landing on a blocked
   * day is drawn unavailable and refuses the click, rather than committing a
   * value the grid beside it would not accept. A blocked day that is TYPED is
   * reported and marked invalid.
   */
  disabledDates?: CalendarProps['disabled']
  /**
   * Shortcuts shown beside the grid. Pass `true` for the built-in set, an array
   * for your own, or leave it off for none.
   */
  presets?: boolean | DatePreset<Date>[]
  /** Submits the date in a form as `yyyy-mm-dd`. */
  name?: string
}

/** One list of refusals out of the three props that make them. */
function refusals(
  disabledDates: CalendarProps['disabled'],
  min: Date | undefined,
  max: Date | undefined,
) {
  const own = Array.isArray(disabledDates) ? disabledDates : [disabledDates]
  return [
    ...own.filter((matcher) => matcher !== undefined),
    ...(min ? [{ before: min }] : []),
    ...(max ? [{ after: max }] : []),
  ]
}

/** The locale's name for the reader's eye, and the parts for the reader's hands. */
function usePickerLocale(
  locale: CalendarProps['locale'],
  min: Date | undefined,
  max: Date | undefined,
) {
  const tag = useLocale(locale?.code)
  const minYear = min?.getFullYear()
  const maxYear = max?.getFullYear()
  return useMemo(
    () => ({
      // The visitor's own locale, not a fixed `dd/mm/yyyy`: `03/04` is March the
      // fourth in one country and the third of April in the next.
      print: (date: Date) => new Intl.DateTimeFormat(tag, { dateStyle: 'medium' }).format(date),
      segments: dateSegments(tag, minYear, maxYear),
    }),
    [tag, minYear, maxYear],
  )
}

/**
 * A date, chosen from a calendar.
 *
 * A trigger and a `Calendar` in a `Popover` — not a new component so much as
 * the composition people otherwise assemble slightly differently on every
 * screen.
 *
 * The control is a button by default, because most dates are chosen rather than
 * known. Add `editable` where the reader may already have the date in hand: the
 * button becomes a `DateField`, whose parts are in the reader's own order, so
 * typing needs no format and nothing has to be parsed.
 *
 * The calendar opens on the chosen date, or on `defaultMonth` while there is
 * none.
 *
 * @example
 * <Field label="Publish on"><DatePicker label="Publish on" /></Field>
 * @example
 * <Field label="Date of birth">
 *   <DatePicker label="Date of birth" editable max={new Date()} defaultMonth={new Date(1990, 0)} />
 * </Field>
 */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  label,
  placeholder = 'Pick a date',
  disabled = false,
  disabledDates,
  format,
  presets,
  editable = false,
  clearable = false,
  clearLabel = 'Clear date',
  openLabel = 'Open calendar',
  min,
  max,
  defaultMonth,
  locale,
  calendarLabels,
  name,
  className,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
}: DatePickerProps) {
  const rail = presets === true ? DATE_PRESETS : presets || undefined
  const [open, setOpen] = useState(false)
  const [current, hold] = useHeldValue(value, defaultValue, isoDate)
  const { print, segments } = usePickerLocale(locale, min, max)
  const field = useFieldControl()

  const change = (next: Date | undefined) => {
    hold(next)
    onValueChange?.(next)
  }
  const choose = (next: Date | undefined) => {
    change(next)
    if (next) setOpen(false)
  }

  const blocked = refusals(disabledDates, min, max)
  const refuses = (date: Date) => dateMatchModifiers(date, blocked)
  // Only a typed date can be one the grid would have refused, but a value the
  // caller passes in can be too, and says nothing on a trigger that looks fine.
  const invalid = isInvalid(undefined, ariaInvalid) || (editable && !!current && refuses(current))

  return (
    <PickerShell
      open={open}
      onOpenChange={setOpen}
      id={id}
      label={label}
      describedBy={describedBy}
      invalid={invalid}
      disabled={disabled}
      className={className}
      printed={current ? (format ?? print)(current) : undefined}
      placeholder={placeholder}
      clearLabel={clearLabel}
      openLabel={openLabel}
      clearable={clearable}
      onClear={clearable && current ? () => change(undefined) : undefined}
      typed={
        editable
          ? (firstId) => (
              <SegmentGroup
                segments={segments}
                codec={DATE_CODEC}
                value={current}
                onValueChange={change}
                id={firstId}
                label={label}
                labelledBy={field?.labelId}
                describedBy={describedBy}
                required={isInvalid(undefined, ariaRequired)}
                invalid={invalid}
                disabled={disabled}
              />
            )
          : undefined
      }
      hidden={
        name !== undefined && (
          <input
            type="hidden"
            name={name}
            disabled={disabled}
            value={current ? isoDate(current) : ''}
          />
        )
      }
    >
      {rail && (
        <PresetRail
          presets={rail}
          onPick={choose}
          label={`${label} shortcuts`}
          blocked={refuses}
          chosen={(date) => current !== undefined && isoDate(date) === isoDate(current)}
        />
      )}
      <Calendar
        {...calendarLabels}
        mode="single"
        selected={current}
        onSelect={choose}
        disabled={blocked}
        defaultMonth={current ?? defaultMonth}
        startMonth={min}
        endMonth={max}
        locale={locale}
        autoFocus
      />
    </PickerShell>
  )
}

export interface DateRangePickerProps extends PickerProps {
  /** The range, when the caller holds it. `null` is held and empty. */
  value?: DateRange | null
  defaultValue?: DateRange
  onValueChange?: (value: DateRange | undefined) => void
  /** Names the control. Announced together with the printed range, not instead of it. */
  label: string
  /**
   * Days the reader may not choose.
   *
   * Reaches the shortcut rail as well as the grid, at the ENDS of each preset
   * range — a shortcut whose interior straddles a blocked day is still offered,
   * the way the grid still lets a reader drag a range across one.
   */
  disabledDates?: CalendarProps['disabled']
  /** How many months are shown side by side. Falls back to one under `sm`. */
  months?: number
  /**
   * Shortcuts shown beside the grid — Last 30 days and its neighbours. `true`
   * for the built-in set, an array for your own.
   *
   * On by default here and off on the single picker, because "last 30 days" is
   * most of what a range picker is ever asked for, while a single date is
   * usually a specific one.
   */
  presets?: boolean | DatePreset<DateRange>[]
  /** Submits the first day in a form as `yyyy-mm-dd`. */
  startName?: string
  /** Submits the last day in a form as `yyyy-mm-dd`. */
  endName?: string
  /** Names the first half when `editable`. */
  startLabel?: string
  /** Names the second half when `editable`. */
  endLabel?: string
}

const rangeText = ({ from, to }: DateRange) =>
  from || to ? `${from ? isoDate(from) : ''}/${to ? isoDate(to) : ''}` : ''

/**
 * A span of dates — a stay, a reporting period, a filter.
 *
 * Two months side by side, because a range that crosses a month boundary is the
 * common case, and paging back and forth to see both ends is what makes a range
 * picker tiring. Under `sm` there is one, since two stacked months are taller
 * than the phone showing them.
 *
 * The panel stays open until both ends are chosen: a range is not a value until
 * it has a second date, and closing on the first one would mean re-opening to
 * finish.
 *
 * With `editable`, the two ends are two `DateField`s in one box. An end before
 * the start is reported and marked invalid rather than swapped, because
 * swapping two dates under a reader who is halfway through typing the second
 * would rewrite the first.
 *
 * @example
 * <DateRangePicker label="Reporting period" />
 */
export function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  label,
  placeholder = 'Pick a range',
  disabled = false,
  disabledDates,
  months = 2,
  format,
  presets = true,
  editable = false,
  clearable = false,
  clearLabel = 'Clear dates',
  openLabel = 'Open calendar',
  min,
  max,
  defaultMonth,
  locale,
  calendarLabels,
  startName,
  endName,
  startLabel = 'Start date',
  endLabel = 'End date',
  className,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
}: DateRangePickerProps) {
  const rail = presets === true ? RANGE_PRESETS : presets || undefined
  const [open, setOpen] = useState(false)
  const [held, hold] = useHeldValue(value, defaultValue, rangeText)
  const current = held && (held.from || held.to) ? held : undefined
  const { print, segments } = usePickerLocale(locale, min, max)
  const wide = useWideScreen()

  const blocked = refusals(disabledDates, min, max)
  const refuses = (range: DateRange) =>
    [range.from, range.to].some((date) => date != null && dateMatchModifiers(date, blocked))
  const backwards = isOutside(current?.to, current?.from)
  const invalid =
    isInvalid(undefined, ariaInvalid) || (editable && !!current && (backwards || refuses(current)))

  /**
   * How many days have been clicked since the panel opened.
   *
   * Counted, rather than inferred from the range being "complete", because the
   * first click returns `{ from: day, to: day }` — a complete range by any
   * reading of the value. Closing on that meant every attempt at a range
   * produced a one-day one and shut the panel, which is the opposite of what a
   * range picker is for. It is also the only thing that tells a half-made range
   * from a range of one day, which the trigger has to print differently.
   */
  const [clicks, setClicks] = useState(0)

  const change = (next: DateRange | undefined) => {
    hold(next)
    onValueChange?.(next)
  }

  const choose = (next: DateRange | undefined) => {
    setClicks(clicks + 1)
    change(next)
    if (clicks >= 1 && next?.from && next.to) setOpen(false)
  }

  /** A whole range in one gesture: a shortcut, a typed end, or nothing at all. */
  const replace = (next: DateRange | undefined) => {
    setClicks(0)
    change(next)
  }

  const type = (end: 'from' | 'to') => (date: Date | undefined) => {
    const next = { from: current?.from, to: current?.to, [end]: date }
    replace(next.from || next.to ? next : undefined)
  }

  const setPanel = (next: boolean) => {
    if (next) setClicks(0)
    setOpen(next)
  }

  const show = format ?? print
  const oneDay = current?.from && current.to && isoDate(current.from) === isoDate(current.to)
  const printed = !current?.from
    ? undefined
    : !current.to || (oneDay && clicks === 1)
      ? `${show(current.from)} – …`
      : oneDay
        ? show(current.from)
        : `${show(current.from)} – ${show(current.to)}`

  const half = (end: 'from' | 'to', firstId?: string) => (
    <SegmentGroup
      segments={segments}
      codec={DATE_CODEC}
      value={current?.[end]}
      onValueChange={type(end)}
      id={firstId}
      label={end === 'from' ? startLabel : endLabel}
      describedBy={describedBy}
      required={isInvalid(undefined, ariaRequired)}
      invalid={invalid}
      disabled={disabled}
    />
  )

  return (
    <PickerShell
      open={open}
      onOpenChange={setPanel}
      id={id}
      label={label}
      describedBy={describedBy}
      invalid={invalid}
      disabled={disabled}
      className={className}
      printed={printed}
      placeholder={placeholder}
      clearLabel={clearLabel}
      openLabel={openLabel}
      clearable={clearable}
      onClear={clearable && current ? () => replace(undefined) : undefined}
      pair
      typed={
        editable
          ? (firstId) => (
              <>
                {half('from', firstId)}
                <span aria-hidden="true" className="text-(--ink-3-aa)">
                  –
                </span>
                {half('to')}
              </>
            )
          : undefined
      }
      hidden={
        <>
          {startName !== undefined && (
            <input
              type="hidden"
              name={startName}
              disabled={disabled}
              value={current?.from ? isoDate(current.from) : ''}
            />
          )}
          {endName !== undefined && (
            <input
              type="hidden"
              name={endName}
              disabled={disabled}
              value={current?.to ? isoDate(current.to) : ''}
            />
          )}
        </>
      }
    >
      {rail && (
        <PresetRail
          presets={rail}
          onPick={(next) => {
            // A preset is a complete range in one gesture, so the panel closes —
            // unlike a first click on the grid, which is half an answer.
            replace(next)
            setOpen(false)
          }}
          label={`${label} shortcuts`}
          blocked={refuses}
          chosen={(range) => current !== undefined && rangeText(range) === rangeText(current)}
        />
      )}
      <Calendar
        {...calendarLabels}
        mode="range"
        // Backwards is a state only typing reaches, and the grid has no way to
        // draw it; it starts again from nothing.
        selected={backwards ? undefined : current}
        onSelect={choose}
        disabled={blocked}
        defaultMonth={current?.from ?? current?.to ?? defaultMonth}
        startMonth={min}
        endMonth={max}
        locale={locale}
        numberOfMonths={wide ? months : 1}
        autoFocus
      />
    </PickerShell>
  )
}

export default DatePicker
