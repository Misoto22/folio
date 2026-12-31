'use client'

import { Button, Field, InputOTP } from '@misoto22/folio'
import { useState } from 'react'

/**
 * What a wrong code should do: say so, empty the row and leave the caret where
 * it is. The next attempt then starts with a keystroke instead of six presses
 * of Backspace. The error goes when typing starts again. Here every code but
 * 2468 is wrong.
 */
export function Example() {
  const [code, setCode] = useState('')
  const [isWrong, setIsWrong] = useState(false)

  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <Field label="PIN" error={isWrong && 'That is not the PIN. Try 2468.'} hint="Four digits.">
        <InputOTP
          length={4}
          autoComplete="off"
          value={code}
          onValueChange={(next) => {
            setCode(next)
            if (next) setIsWrong(false)
          }}
          onComplete={(next) => {
            if (next === '2468') return
            setIsWrong(true)
            setCode('')
          }}
        />
      </Field>
      <Button size="sm" variant="ghost" onClick={() => setCode('')}>
        Start over
      </Button>
    </div>
  )
}
