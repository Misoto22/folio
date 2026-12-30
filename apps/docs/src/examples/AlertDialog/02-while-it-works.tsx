'use client'

import { Alert, AlertDialog, AlertDialogContent, AlertDialogTrigger, Button } from '@misoto22/folio'
import { useState } from 'react'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * onAction returns a promise, so the dialog stays open and busy until the work
 * is done: no second press, no walking away halfway. The first attempt here
 * fails and answers false, which keeps the question on screen with the reason
 * beside it and focus back on the button to try again. The second succeeds and
 * the dialog closes by itself. Closing first and reporting later would leave
 * the reader on a page that says the release is gone while the server has it.
 */
export function Example() {
  const [attempt, setAttempt] = useState(0)
  const hasFailed = attempt === 1

  const withdraw = async () => {
    await wait(1200)
    setAttempt((count) => count + 1)
    return attempt > 0
  }

  return (
    <AlertDialog onOpenChange={(open) => open && setAttempt(0)}>
      <AlertDialogTrigger asChild>
        <Button variant="secondary">Withdraw the release</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        tone="warning"
        title="Withdraw version 0.24.0?"
        description="New installs stop finding it. Projects that already have it keep it."
        actionLabel={hasFailed ? 'Try again' : 'Withdraw'}
        onAction={withdraw}
      >
        {hasFailed && (
          <Alert tone="danger">The registry did not answer. Nothing has changed.</Alert>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
