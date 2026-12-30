import { Field, InputGroup } from '@misoto22/folio'

/**
 * The part nobody should have to type, inside the edge: a scheme, a domain, a
 * currency. The slots are drawn and announced but never submitted, so the value
 * here is maya and not the whole address. Pressing one puts the caret in the
 * field.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Website" hint="Only the name; the rest is fixed.">
        <InputGroup prefix="https://" suffix=".example.com" defaultValue="maya" autoCapitalize="none" />
      </Field>
      <Field label="Price">
        <InputGroup prefix="$" suffix="AUD" inputMode="decimal" defaultValue="240.00" />
      </Field>
    </div>
  )
}
