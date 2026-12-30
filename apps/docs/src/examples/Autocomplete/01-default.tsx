'use client'

import { Autocomplete, Field } from '@misoto22/folio'

const ROLES = [
  { value: 'architect', label: 'Architect', keywords: ['architecture'] },
  { value: 'art-director', label: 'Art director', keywords: ['design'] },
  { value: 'audio-engineer', label: 'Audio engineer', keywords: ['sound'] },
  { value: 'graphic-designer', label: 'Graphic designer', keywords: ['design'] },
  { value: 'illustrator', label: 'Illustrator', keywords: ['drawing', 'design'] },
  { value: 'photographer', label: 'Photographer', keywords: ['camera'] },
  { value: 'product-designer', label: 'Product designer', keywords: ['design', 'ui'] },
  { value: 'translator', label: 'Translator', keywords: ['language'] },
]

/**
 * The field is the filter. Type design and four roles stay, one of which never
 * says the word: keywords are searched and not shown. The arrows move the
 * highlight, Enter takes it, and what was typed stays editable because the
 * focus never leaves the field. Leave it with half a word in it and the last
 * choice comes back, so a form never receives text that is not on the list.
 */
export function Example() {
  return (
    <Field label="Occupation" hint="Start typing, such as “design”." className="w-full max-w-xs">
      <Autocomplete label="Occupation" options={ROLES} placeholder="What do you do?" clearable showChevron />
    </Field>
  )
}
