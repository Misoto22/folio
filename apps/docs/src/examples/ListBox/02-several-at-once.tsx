'use client'

import { ListBox, ListBoxItem, Text } from '@misoto22/folio'
import { useState } from 'react'

const COLUMNS = ['Commit', 'Author', 'Branch', 'Duration', 'Status', 'Environment', 'Finished']

/**
 * With multiple, each option draws a box, so the list says how many answers it
 * takes before anyone has given one. A height from className is all it needs to
 * scroll, and focus brings the option into view. Ctrl+A, or Command+A, takes
 * them all and pressing it again clears them.
 */
export function Example() {
  const [columns, setColumns] = useState<string[]>(['Commit', 'Status'])

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ListBox
        multiple
        label="Columns"
        value={columns}
        onValueChange={setColumns}
        className="max-h-52"
      >
        {COLUMNS.map((column) => (
          <ListBoxItem key={column} value={column}>
            {column}
          </ListBoxItem>
        ))}
      </ListBox>
      <Text size="xs" tone="muted">
        {columns.length} of {COLUMNS.length} shown
      </Text>
    </div>
  )
}
