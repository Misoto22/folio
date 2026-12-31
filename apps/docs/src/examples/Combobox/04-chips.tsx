'use client'

import { Combobox, Field } from '@misoto22/folio'

const PEOPLE = [
  { value: 'maya', label: 'Maya Chen', description: 'Design', group: 'Sydney' },
  { value: 'jonas', label: 'Jonas Wirth', description: 'Design', group: 'Sydney' },
  { value: 'tomas', label: 'Tomás Ferreira', description: 'Platform', group: 'Lisbon' },
  { value: 'ines', label: 'Inês Duarte', description: 'Research', group: 'Lisbon' },
  { value: 'priya', label: 'Priya Nair', description: 'Security', group: 'Remote' },
]

/**
 * display="chips" where every choice has to be checked at a glance: who gets
 * the invitation, not how many. Each chip has its own remove button, and the
 * rest of the box still opens the panel. The field grows with the choice, so
 * keep it for a handful. name submits one entry for each person.
 */
export function Example() {
  return (
    <Field label="Invite" hint="They get an email when you save." className="w-full max-w-md">
      <Combobox
        multiple
        display="chips"
        name="invite"
        label="Invite"
        options={PEOPLE}
        defaultValue={['maya', 'tomas', 'priya']}
        placeholder="Add people"
      />
    </Field>
  )
}
