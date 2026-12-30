'use client'

import { SearchField, Text } from '@misoto22/folio'
import { useState } from 'react'

const PROJECTS = ['Atlas', 'Folio', 'Kairos', 'Ledger', 'Lumen', 'Orbit']

/**
 * Filtering a list that is already on the page. onValueChange runs on every
 * keystroke and on clearing, so the list needs no second path back to full.
 * Escape empties the field, and so does the button that appears with the first
 * character. The count is a live region, because the field can announce what
 * was typed but not what it found.
 */
export function Example() {
  const [query, setQuery] = useState('l')
  const found = PROJECTS.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchField
        aria-label="Search projects"
        placeholder="Search projects"
        value={query}
        onValueChange={setQuery}
      />
      <Text size="sm" tone="muted" role="status">
        {found.length} of {PROJECTS.length}
      </Text>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
        {found.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  )
}
