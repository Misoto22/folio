'use client'

import { Field, InputOTP, Text } from '@misoto22/folio'
import { useState } from 'react'

/**
 * Six slots over one input. Paste 123-456 anywhere in the row and it lands
 * whole, without the dash; a phone offers the code from the message, because
 * there is one field to fill. onComplete runs when the last character arrives,
 * so nobody has to look for a button.
 */
export function Example() {
  const [sent, setSent] = useState('')

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Field label="Verification code" hint="Six digits, sent to •••• 678.">
        <InputOTP groupSize={3} onComplete={setSent} />
      </Field>
      <Text size="sm" tone="muted" role="status">
        {sent ? `Checking ${sent}…` : 'Waiting for the code.'}
      </Text>
    </div>
  )
}
