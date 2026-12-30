'use client'

import { Slider } from '@misoto22/folio'

/**
 * Marks for the values worth finding again. The first slider steps from mark to
 * mark, so nothing between them can be chosen; the second moves freely and the
 * marks are only landmarks. Press a label to go there. On a range, the ones
 * inside it are drawn as covered.
 */
export function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-10">
      <Slider
        label="Text size"
        defaultValue={[2]}
        min={0}
        max={4}
        step={1}
        marks={[
          { value: 0, label: 'XS' },
          { value: 1, label: 'S' },
          { value: 2, label: 'M' },
          { value: 3, label: 'L' },
          { value: 4, label: 'XL' },
        ]}
        format={(n) => ['Extra small', 'Small', 'Medium', 'Large', 'Extra large'][n] ?? String(n)}
        showValue
      />
      <Slider
        label={['Earliest hour', 'Latest hour']}
        defaultValue={[9, 17]}
        max={24}
        marks={[{ value: 0, label: '00:00' }, 6, { value: 12, label: '12:00' }, 18, { value: 24, label: '24:00' }]}
        format={(n) => `${String(n).padStart(2, '0')}:00`}
        showValue
      />
    </div>
  )
}
