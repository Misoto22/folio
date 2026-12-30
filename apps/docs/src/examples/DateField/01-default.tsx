import { DateField, Field } from '@misoto22/folio'

/**
 * Three parts in the order the reader's own locale writes them. Type the
 * digits straight through: a part that can hold no more moves on by itself, so
 * 4 goes to the next box and 3 waits for a second digit. A two-digit year is
 * read when the field is left — 68 is 1968, 30 is 2030. max refuses the future,
 * and refusing here means marking: the date stays as typed, drawn and announced
 * as invalid, because moving it into range would store a day nobody entered.
 */
export function Example() {
  return (
    <Field label="Date of birth" hint="As it appears on your passport." className="w-full max-w-xs">
      <DateField name="dob" max={new Date()} />
    </Field>
  )
}
