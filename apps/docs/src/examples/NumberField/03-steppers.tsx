import { Field, NumberField } from '@misoto22/folio'

/**
 * A number that is chosen and stays small gets buttons in place of the grip.
 * One press is one step, holding repeats, and the button that has nowhere left
 * to go is disabled. They sit out of the tab order, because the arrow keys do
 * the same from the field. A finger has no arrow keys, which is who they are
 * for.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Field label="Seats" hint="Between 1 and 20.">
        <NumberField defaultValue={1} min={1} max={20} steppers />
      </Field>
      <Field label="Session length">
        <NumberField defaultValue={45} min={15} max={120} step={15} unit="min" steppers />
      </Field>
    </div>
  )
}
