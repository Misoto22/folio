'use client'

import { Field, Select, SelectItem } from '@misoto22/folio'

/**
 * The Field's error is the whole of it. It sets aria-invalid on the trigger,
 * which is the spelling the danger border reads, so there is nothing to pass
 * twice; the edge stays red while the field is hovered, focused and open. Note
 * the placeholder rather than a defaultValue: a select that opens already
 * answered is one nobody has actually answered.
 */
export function Example() {
  return (
    <Field label="Plan" required error="Choose a plan before inviting your team." className="w-full max-w-xs">
      <Select label="Plan" placeholder="Select a plan">
        <SelectItem value="solo">Solo — one seat</SelectItem>
        <SelectItem value="studio">Studio — ten seats</SelectItem>
        <SelectItem value="agency">Agency — unlimited seats</SelectItem>
      </Select>
    </Field>
  )
}
