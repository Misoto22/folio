'use client'

import { DateRangePicker, Field } from '@misoto22/folio'

/**
 * Two dates in one box, one calendar behind both. startLabel and endLabel name
 * the halves, startName and endName submit them. An end before the start is
 * marked rather than swapped: a reader halfway through typing the second date
 * should not watch the first one change. clearable adds the button that empties
 * both, there only while there is something to empty.
 */
export function Example() {
  return (
    <Field label="Stay" hint="Two nights or more." className="w-full max-w-md">
      <DateRangePicker
        label="Stay"
        editable
        clearable
        presets={false}
        startLabel="Arrive"
        endLabel="Leave"
        defaultValue={{ from: new Date(2026, 8, 10), to: new Date(2026, 8, 17) }}
      />
    </Field>
  )
}
