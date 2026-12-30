import { Field, RadioGroup, RadioGroupItem } from '@misoto22/folio'

/**
 * Short options in a row that wraps. All four arrow keys still move between
 * them, because a row that has wrapped has an up and a down. The second group
 * has an error on its Field, which marks the group for a screen reader and every
 * circle for the eye.
 */
export function Example() {
  return (
    <div className="flex flex-col gap-8">
      <Field label="Paper">
        <RadioGroup orientation="horizontal" defaultValue="matt">
          <RadioGroupItem value="matt">Matt</RadioGroupItem>
          <RadioGroupItem value="gloss">Gloss</RadioGroupItem>
          <RadioGroupItem value="baryta">Baryta</RadioGroupItem>
        </RadioGroup>
      </Field>
      <Field label="Size" required error="Choose a size.">
        <RadioGroup orientation="horizontal">
          <RadioGroupItem value="a4">A4</RadioGroupItem>
          <RadioGroupItem value="a3">A3</RadioGroupItem>
          <RadioGroupItem value="a2">A2</RadioGroupItem>
        </RadioGroup>
      </Field>
    </div>
  )
}
