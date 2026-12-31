'use client'

import { Button, Checkbox, Field } from '@misoto22/folio'
import { useState } from 'react'

/**
 * One box that has to be ticked. The Field carries the message to the box, so
 * it is announced where the reader is and not only drawn below them; the red
 * edge is there for the eye and would mean nothing on its own. Continue without
 * ticking it to see both.
 */
export function Example() {
  const [isAgreed, setIsAgreed] = useState(false)
  const [isTried, setIsTried] = useState(false)

  return (
    <form
      noValidate
      className="flex max-w-sm flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setIsTried(true)
      }}
    >
      <Field error={isTried && !isAgreed ? 'Agree to the terms to continue.' : undefined}>
        <Checkbox
          name="terms"
          required
          checked={isAgreed}
          onCheckedChange={(next) => setIsAgreed(next === true)}
        >
          I agree to the terms of service
        </Checkbox>
      </Field>
      <Button type="submit">Continue</Button>
    </form>
  )
}
