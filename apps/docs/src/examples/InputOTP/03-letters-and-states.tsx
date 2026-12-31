import { Field, InputOTP } from '@misoto22/folio'

/**
 * characters="alphanumeric" for a recovery code with letters in it, and the two
 * states a form puts the row in. An invalid row turns every slot, since the
 * code is wrong as a whole and nobody can say which character did it.
 */
export function Example() {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Field label="Recovery code" hint="Letters and digits.">
        <InputOTP length={8} groupSize={4} characters="alphanumeric" defaultValue="K7QX" autoComplete="off" />
      </Field>
      <Field label="Email code" error="That code has expired. Ask for a new one.">
        <InputOTP defaultValue="904112" />
      </Field>
      <Field label="Text message code">
        <InputOTP disabled />
      </Field>
    </div>
  )
}
