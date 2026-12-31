'use client'

import { Autocomplete, Badge, Field } from '@misoto22/folio'

const AIRPORTS = [
  { value: 'AMS', label: 'Amsterdam', description: 'Schiphol' },
  { value: 'HND', label: 'Tokyo Haneda', description: 'Closest to the city' },
  { value: 'NRT', label: 'Tokyo Narita', description: 'Most long flights' },
  { value: 'SYD', label: 'Sydney', description: 'Kingsford Smith' },
  { value: 'YVR', label: 'Vancouver', description: 'Sea Island' },
]

/**
 * renderOption draws the inside of a row, here with the code a traveller looks
 * for. The label is still what the field prints and what a screen reader hears,
 * so a row can hold anything, and selected says which one to mark. footer stays
 * put while the list scrolls, which is where to say how much of a long list is
 * not on show.
 */
export function Example() {
  return (
    <Field label="Flying to" className="w-full max-w-sm">
      <Autocomplete
        label="Flying to"
        options={AIRPORTS}
        defaultValue="HND"
        placeholder="City or airport"
        renderOption={(airport, { selected }) => (
          <span className="flex min-w-0 flex-1 items-center gap-3">
            <Badge tone={selected ? 'accent' : 'neutral'} className="w-12 justify-center font-mono">{airport.value}</Badge>
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{airport.label}</span>
              <span className="truncate text-xs text-(--ink-3-aa)">{airport.description}</span>
            </span>
          </span>
        )}
        footer="5 of 214 airports. Keep typing to narrow them."
      />
    </Field>
  )
}
