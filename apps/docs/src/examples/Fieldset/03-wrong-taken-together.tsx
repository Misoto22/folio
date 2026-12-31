'use client'

import { Field, Fieldset, NumberField } from '@misoto22/folio'
import { useState } from 'react'

/**
 * Each number is fine and the pair is not. That is the error a fieldset is for:
 * it belongs to neither field, so marking one of them would send the reader to
 * correct something that is not wrong. Raise the first above the second to see
 * it. A problem with one field alone stays in that field's own error.
 */
export function Example() {
  const [low, setLow] = useState(20)
  const [high, setHigh] = useState(10)
  const isCrossed = low > high

  return (
    <Fieldset
      legend="Seats"
      description="A team is billed for at least the first number."
      error={isCrossed ? 'The smallest team is larger than the largest.' : undefined}
      className="w-full max-w-md"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Smallest team">
          <NumberField value={low} onValueChange={setLow} min={1} max={100} />
        </Field>
        <Field label="Largest team">
          <NumberField value={high} onValueChange={setHigh} min={1} max={100} />
        </Field>
      </div>
    </Fieldset>
  )
}
