'use client'

import { Button, Field, InputGroup } from '@misoto22/folio'
import { useState } from 'react'

/**
 * A button that acts on the value belongs in action and not in suffix, because
 * a suffix sends its press to the field. Button at size="sm" is the size that
 * fits inside the edge. The button is a tab stop of its own, and focus on it
 * rings the button rather than the field.
 */
export function Example() {
  const [isShown, setIsShown] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Password">
        <InputGroup
          type={isShown ? 'text' : 'password'}
          autoComplete="current-password"
          defaultValue="correct horse battery"
          action={
            <Button size="sm" variant="ghost" aria-pressed={isShown} onClick={() => setIsShown(!isShown)}>
              Show
            </Button>
          }
        />
      </Field>
      <Field label="Invite link" hint="Works once, for seven days.">
        <InputGroup
          readOnly
          value="folio.example.com/i/7f3k2"
          action={
            <Button size="sm" variant="secondary" onClick={() => setIsCopied(true)}>
              {isCopied ? 'Copied' : 'Copy'}
            </Button>
          }
        />
      </Field>
    </div>
  )
}
