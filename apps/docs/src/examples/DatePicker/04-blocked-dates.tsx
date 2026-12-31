import { DatePicker, Field } from '@misoto22/folio'

/** Midnight today, so the day itself stays choosable and yesterday does not. */
const TODAY = new Date(new Date().setHours(0, 0, 0, 0))

/**
 * disabledDates goes straight through to the calendar: past days and weekends
 * are refused here, and the grid will not commit one. A preset rail beside it
 * would ask the same rules, so a shortcut landing on a Sunday is unavailable
 * rather than a way round them. For a plain earliest or latest day, min and max
 * say it more shortly and stop the calendar there as well. Reach for
 * disabledDates rather than disabled, too: disabled takes the trigger out of the tab order and blocks its
 * pointer events, and the trigger is the only place the chosen date is printed.
 */
export function Example() {
  return (
    <Field
      label="Site visit"
      hint="Weekdays only, and not in the past."
      className="w-full max-w-xs"
    >
      <DatePicker label="Site visit" disabledDates={[{ before: TODAY }, { dayOfWeek: [0, 6] }]} />
    </Field>
  )
}
