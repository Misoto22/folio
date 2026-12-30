import { Field, InputGroup } from '@misoto22/folio'
import { Mail } from '@misoto22/folio/icons'

/**
 * An icon is decoration beside a label, so it carries aria-hidden and the field
 * is not described by it. The Field’s error reddens the whole group: the edge
 * belongs to the group, and an input ringed in red inside it would be a box in
 * a box.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Work email" error="Use the address your company gave you.">
        <InputGroup type="email" prefix={<Mail aria-hidden />} defaultValue="maya@gmail.example" />
      </Field>
      <Field label="Billing email" hint="Set by the account owner.">
        <InputGroup type="email" prefix={<Mail aria-hidden />} disabled defaultValue="accounts@studio.example" />
      </Field>
    </div>
  )
}
