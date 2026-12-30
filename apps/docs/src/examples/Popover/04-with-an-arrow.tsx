'use client'

import { Button, Popover, PopoverContent, PopoverTrigger, Text } from '@misoto22/folio'

const READINGS = [
  { name: 'Aperture', value: 'f/2.8', note: 'Wide enough to lose the wall behind her.' },
  { name: 'Shutter', value: '1/125', note: 'The slowest that still holds a hand.' },
  { name: 'Film', value: 'Portra 400', note: 'Pushed one stop in the lab.' },
]

/**
 * Three triggers side by side, and an arrow that says which one is speaking.
 * That is what it is for: a panel beside a single button needs no pointer, and
 * one that appears everywhere is only another shape on the page. An arrow sits
 * outside the panel, so this version does not scroll. Leave it off for content
 * that might be taller than the screen.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {READINGS.map((reading) => (
        <Popover key={reading.name}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">{reading.value}</Button>
          </PopoverTrigger>
          <PopoverContent label={reading.name} arrow className="w-56">
            <Text size="sm" tone="strong">{reading.name}</Text>
            <Text size="sm" tone="muted" className="mt-1">{reading.note}</Text>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}
