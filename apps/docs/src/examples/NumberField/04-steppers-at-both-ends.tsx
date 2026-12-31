import { Field, NumberField } from '@misoto22/folio'

/**
 * steppers="split" puts minus and plus at opposite ends, with the number
 * between them. The two are too far apart to hit by mistake, which suits a
 * phone and a number that is mostly pressed rather than typed.
 * variant="quiet" gives up the edge for a tint, for a field that stands on a
 * card of its own.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Field label="Guests">
        <NumberField defaultValue={2} min={1} max={12} steppers="split" />
      </Field>
      <Field label="Nights">
        <NumberField defaultValue={3} min={1} max={30} steppers="split" variant="quiet" />
      </Field>
    </div>
  )
}
