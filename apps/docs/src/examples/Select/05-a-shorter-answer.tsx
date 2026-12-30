'use client'

import { Field, Select, SelectItem } from '@misoto22/folio'
import { useState } from 'react'

const PASSES = [
  { value: 'day', label: 'One day, all rooms', short: 'Day pass', price: '$24' },
  { value: 'week', label: 'One week, all rooms', short: 'Week pass', price: '$90' },
  { value: 'year', label: 'One year, with guests', short: 'Year pass', price: '$310' },
]

/**
 * The list can say more than the field has room for. valueContent is what the
 * closed field prints in place of the option's full words, and endContent on an
 * item is the figure at the end of its row, read out as its description. On the
 * Select itself, endContent takes the chevron's place, for an answer that was
 * worked out elsewhere and is only shown here.
 */
export function Example() {
  const [pass, setPass] = useState('week')
  const chosen = PASSES.find(({ value }) => value === pass)!

  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Field label="Museum pass">
        <Select label="Museum pass" value={pass} onValueChange={setPass} valueContent={chosen.short}>
          {PASSES.map(({ value, label, price }) => (
            <SelectItem key={value} value={value} endContent={price}>
              {label}
            </SelectItem>
          ))}
        </Select>
      </Field>
      <Field label="Price band">
        <Select label="Price band" value="adult" disabled endContent="From your age">
          <SelectItem value="adult">Adult</SelectItem>
          <SelectItem value="child">Child</SelectItem>
        </Select>
      </Field>
    </div>
  )
}
