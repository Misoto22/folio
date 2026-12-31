'use client'

import { Button, Field, InputGroup } from '@misoto22/folio'
import { CircleCheck, Mail } from '@misoto22/folio/icons'
import { useState } from 'react'

const isWork = (email: string) => /^\S+@halden\.example$/.test(email)

/**
 * Change the address to one ending in halden.example and the field answers. An
 * icon is decoration beside a label, so it carries aria-hidden and the field is
 * not described by it. The Field’s error reddens the whole group: the edge
 * belongs to the group, and an input ringed in red inside it would be a box in
 * a box.
 */
export function Example() {
  const [email, setEmail] = useState('mina@gmail.example')
  const isRight = isWork(email)

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field
        label="Work email"
        hint={isRight ? 'We will send a code to this address.' : undefined}
        error={isRight ? undefined : 'Your team signs in with a halden.example address.'}
      >
        <InputGroup
          type="email"
          prefix={<Mail aria-hidden />}
          suffix={
            isRight ? (
              <CircleCheck aria-hidden className="text-(--success) animate-[folio-glyph-in_var(--duration-settle)_var(--spring)]" />
            ) : undefined
          }
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Button disabled={!isRight} fullWidth>Send the code</Button>
    </div>
  )
}
