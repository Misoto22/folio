'use client'

import { Field, Select, SelectItem } from '@misoto22/folio'

/**
 * A second line for what decides the choice. description stays in the panel:
 * the closed trigger shows the option’s own words, and typeahead matches only
 * those. Written into children instead, the whole sentence would be copied to
 * the trigger and cut off there.
 */
export function Example() {
  return (
    <Field label="Role" className="w-full max-w-xs">
      <Select label="Role" defaultValue="editor">
        <SelectItem value="viewer" description="Reads everything, changes nothing.">Viewer</SelectItem>
        <SelectItem value="editor" description="Edits and publishes projects.">Editor</SelectItem>
        <SelectItem value="owner" description="Also manages billing and people.">Owner</SelectItem>
      </Select>
    </Field>
  )
}
