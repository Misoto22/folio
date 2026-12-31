import { Checkbox, Field, Fieldset, Input } from '@misoto22/folio'

/**
 * An address: four fields, one question. The legend is read out on entering the
 * group by whichever field a reader arrives at, so “Street” is heard as the
 * street of the billing address and not of some other one. A heading above the
 * same fields would look identical and say nothing at that moment.
 */
export function Example() {
  return (
    <Fieldset
      legend="Billing address"
      description="Printed on every invoice."
      className="w-full max-w-md"
    >
      <Field label="Street">
        <Input name="street" autoComplete="billing address-line1" defaultValue="14 Harbour Street" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="City">
          <Input name="city" autoComplete="billing address-level2" defaultValue="Sydney" />
        </Field>
        <Field label="Postcode">
          <Input name="postcode" autoComplete="billing postal-code" defaultValue="2000" />
        </Field>
      </div>
      <Checkbox name="same" defaultChecked>
        Deliver to this address as well
      </Checkbox>
    </Fieldset>
  )
}
