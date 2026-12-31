'use client'

import { DatePicker, Field } from '@misoto22/folio'

/**
 * editable swaps the trigger for a DateField with the calendar behind a button
 * at its end. A reader who knows the date types it, in the order their own
 * locale writes one; a reader who does not opens the month, and Alt with the
 * down arrow opens it from the keyboard. For a birthday, max shuts out the
 * future and defaultMonth opens the calendar somewhere near an answer instead
 * of on this month.
 */
export function Example() {
  return (
    <Field label="Date of birth" className="w-full max-w-xs">
      <DatePicker
        label="Date of birth"
        editable
        clearable
        max={new Date()}
        defaultMonth={new Date(1990, 0, 1)}
      />
    </Field>
  )
}
