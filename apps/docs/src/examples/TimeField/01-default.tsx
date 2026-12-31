'use client'

import { Field, Text, TimeField } from '@misoto22/folio'
import { useState } from 'react'

/**
 * The reader's own clock on the outside and one format on the inside. Whether
 * there is an AM and a PM is decided by the locale; what onValueChange reports
 * is HH:mm on the twenty-four-hour clock either way, which is what a database
 * column and a native time input both hold. A and P set the day period.
 */
export function Example() {
  const [time, setTime] = useState<string | undefined>('14:30')

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Field label="Starts">
        <TimeField value={time ?? null} onValueChange={setTime} />
      </Field>
      <Text size="sm" tone="muted">
        {time ?? 'not a time yet'}
      </Text>
    </div>
  )
}
