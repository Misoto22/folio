'use client'

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
  Button,
  Field,
  Input,
} from '@misoto22/folio'
import { useState } from 'react'

const NAME = 'kyoto'

/**
 * For the few actions nothing can bring back, ask for the name. actionDisabled
 * holds the button until it matches, and typing it is slow enough to make the
 * reader look at which one they are deleting. Keep it for that: a dialog that
 * asks for a name every time is typed through as blindly as one that asks for a
 * click. The field empties when the dialog closes, so it cannot arrive already
 * answered.
 */
export function Example() {
  const [typed, setTyped] = useState('')

  return (
    <AlertDialog onOpenChange={() => setTyped('')}>
      <AlertDialogTrigger asChild>
        <Button variant="danger-soft">Delete workspace</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        title="Delete the kyoto workspace?"
        description="Four hundred frames and every version of them. There is no backup."
        actionLabel="Delete workspace"
        actionDisabled={typed !== NAME}
      >
        <Field label={`Type ${NAME} to confirm`}>
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" />
        </Field>
      </AlertDialogContent>
    </AlertDialog>
  )
}
