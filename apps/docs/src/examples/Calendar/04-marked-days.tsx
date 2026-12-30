'use client'

import { Calendar } from '@misoto22/folio'
import { useState } from 'react'

const DEADLINES = [new Date(2026, 8, 4), new Date(2026, 8, 17), new Date(2026, 8, 25)]

/**
 * A dot under the days with something on them. marked takes the same matchers
 * disabled does, and says nothing about whether a day can be chosen — the 17th
 * here is both marked and selected, and the dot takes the number's colour so it
 * survives the fill. markedLabel is the other half: it joins the day's
 * announced name, and without it the dot is information for sighted readers
 * only.
 */
export function Example() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 8, 17))

  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={new Date(2026, 8, 1)}
      marked={DEADLINES}
      markedLabel="has a deadline"
      labels={{ labelNav: () => 'Marked days example navigation' }}
    />
  )
}
