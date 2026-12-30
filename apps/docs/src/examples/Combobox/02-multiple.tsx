'use client'

import { Combobox, Field } from '@misoto22/folio'

const TAGS = [
  { value: 'film', label: 'Film' },
  { value: 'digital', label: 'Digital' },
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscape', label: 'Landscape' },
  { value: 'street', label: 'Street' },
  { value: 'night', label: 'Night' },
]

/**
 * Several at once, with the trigger summarising rather than listing: two labels,
 * then a count. That threshold is what stops the field growing with its value
 * and reflowing the form on every pick. The panel stays open while you choose,
 * and the clear button beside the chevron is a sibling of the trigger rather
 * than nested in it, which would be invalid markup that browsers take apart.
 * The trigger is named by its label and
 * its summary together — aria-labelledby pointing at both — so a screen reader
 * hears “Tags 3 selected” rather than only the label, and the count is
 * confirmable without opening the panel.
 */
export function Example() {
  return (
    <Field
      label="Tags"
      hint="The panel stays open while you pick; past two it counts instead of listing."
      className="w-full max-w-xs"
    >
      <Combobox multiple label="Tags" options={TAGS} defaultValue={['film']} placeholder="Add tags" />
    </Field>
  )
}
