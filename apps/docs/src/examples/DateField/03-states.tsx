import { DateField, Field } from '@misoto22/folio'

/**
 * Out of range, read-only and disabled. The first holds a date before its min,
 * which paints the edge and marks every part — the sentence saying why is the
 * Field's to write, since the control knows the rule and not the reason.
 * readOnly can still be reached and read part by part, and still submits;
 * disabled can do neither.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field label="Check-in" error="We open on 1 June 2026.">
        <DateField locale="en-AU" min={new Date(2026, 5, 1)} defaultValue={new Date(2026, 4, 28)} />
      </Field>
      <Field label="Issued">
        <DateField locale="en-AU" readOnly defaultValue={new Date(2026, 0, 9)} />
      </Field>
      <Field label="Renews">
        <DateField locale="en-AU" disabled defaultValue={new Date(2027, 0, 9)} />
      </Field>
    </div>
  )
}
