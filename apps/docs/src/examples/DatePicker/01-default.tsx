'use client'

import { DatePicker, Field } from '@misoto22/folio'

/**
 * A trigger and a Calendar in a Popover. The trigger is one button that prints
 * the chosen date in the visitor's own locale, because 03/04 is March the fourth
 * in one country and the third of April in the next. The calendar opens on the
 * date already chosen, and its caption opens a month and year picker, so a date
 * years back is a few presses rather than twenty-four. Where the reader is
 * likely to know the date, add editable and let them type it.
 */
export function Example() {
  return (
    <Field
      label="Publish on"
      hint="Press the month name to move by month or year."
      className="w-full max-w-xs"
    >
      <DatePicker label="Publish on" />
    </Field>
  )
}
