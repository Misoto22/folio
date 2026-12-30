'use client'

import { Alert, Button, Field, Input } from '@misoto22/folio'
import { useState } from 'react'

type State = 'idle' | 'sending' | 'failed' | 'sent'

/**
 * An invitation came back, because the address has a typing mistake in it.
 * Correct it and send again. The alert is mounted when there is
 * something to say and gone when there is not: a region kept permanently in the
 * page announces only when its words change, so a second failure with the same
 * message would be announced to nobody. The message names what went wrong, and
 * the field it is about says how to put it right.
 */
export function Example() {
  const [email, setEmail] = useState('ines@haldne.example')
  const [state, setState] = useState<State>('failed')

  const send = () => {
    setState('sending')
    setTimeout(() => setState(email.endsWith('@halden.example') ? 'sent' : 'failed'), 900)
  }

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
    >
      {state === 'failed' && (
        <Alert tone="danger" title="The invitation came back" className="motion-safe:animate-[folio-panel-in_var(--duration-settle)_var(--ease)]">
          Nobody receives mail at haldne.example.
        </Alert>
      )}
      {state === 'sent' && (
        <Alert tone="success" title="Invitation sent" className="motion-safe:animate-[folio-panel-in_var(--duration-settle)_var(--ease)]">
          Ines has seven days to accept it.
        </Alert>
      )}
      <Field label="Invite someone to the shop" error={state === 'failed' ? 'Did you mean halden.example?' : undefined}>
        <Input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setState('idle')
          }}
        />
      </Field>
      <div className="flex gap-3">
        <Button type="submit" loading={state === 'sending'}>Send invitation</Button>
        {state === 'failed' && (
          <Button
            variant="secondary"
            onClick={() => {
              setEmail('ines@halden.example')
              setState('idle')
            }}
          >
            Correct it for me
          </Button>
        )}
      </div>
    </form>
  )
}
