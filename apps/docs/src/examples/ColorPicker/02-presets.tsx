'use client'

import { ColorPicker, Field } from '@misoto22/folio'

const INKS = [
  { value: '#101010', label: 'Ink' },
  { value: '#8a3324', label: 'Brick' },
  { value: '#a67c2d', label: 'Ochre' },
  { value: '#3f5f45', label: 'Moss' },
  { value: '#2f4a6b', label: 'Slate blue' },
  { value: 'rgb(16 16 16 / 0.4)', label: 'Ink wash' },
]

/**
 * A palette to start from, at the foot of the panel. Each preset has a name, so
 * a reader who cannot see it hears Brick rather than a string of hex, and
 * pressing one writes it in the notation the panel is set to. They are a
 * shortcut and not a limit: if only these six are allowed, use a RadioGroup.
 */
export function Example() {
  return (
    <Field label="Ink" className="w-full max-w-xs">
      <ColorPicker label="Ink" defaultValue="#8a3324" swatches={INKS} />
    </Field>
  )
}
