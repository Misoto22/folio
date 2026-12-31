import { Field, TimeField } from '@misoto22/folio'

/**
 * A max earlier than its min is a span across midnight, so a night shift needs
 * no special case: 23:30 is inside 22:00 to 06:00 and noon is not. The second
 * field holds noon, and is marked — not moved, because the nearest legal time
 * is a guess about what the reader meant.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field label="Clock on" hint="Between 22:00 and 06:00.">
        <TimeField hourCycle={24} min="22:00" max="06:00" defaultValue="23:30" />
      </Field>
      <Field label="Clock off" error="The night shift ends by 06:00.">
        <TimeField hourCycle={24} min="22:00" max="06:00" defaultValue="12:00" />
      </Field>
    </div>
  )
}
