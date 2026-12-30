'use client'

import { Alert, Button, Progress } from '@misoto22/folio'
import { useEffect, useState } from 'react'

const TOTAL = 240

/**
 * A notice on one line, for the top of a page. actionPlacement end puts the
 * button beside the message and drops it below when the line runs out of room.
 * onClose draws the close control and nothing more: only the page knows whether
 * the notice should come back tomorrow. The one under it reports work that is
 * still going on, and can be left alone. Do not make a danger dismissible while
 * it is still true.
 */
export function Example() {
  const [isShown, setIsShown] = useState(true)
  const [done, setDone] = useState(96)

  useEffect(() => {
    if (done >= TOTAL) return
    const timer = setTimeout(() => setDone(Math.min(TOTAL, done + 12)), 700)
    return () => clearTimeout(timer)
  }, [done])

  return (
    <div className="flex w-full flex-col gap-4">
      {isShown ? (
        <Alert
          title="Orders placed before Friday arrive by Easter."
          actionPlacement="end"
          action={<Button size="sm" variant="secondary">Delivery dates</Button>}
          onClose={() => setIsShown(false)}
          closeLabel="Dismiss the delivery notice"
        />
      ) : (
        <Button className="self-start" size="sm" variant="outline" onClick={() => setIsShown(true)}>
          Show the notice again
        </Button>
      )}
      <Alert
        tone={done >= TOTAL ? 'success' : 'info'}
        title={done >= TOTAL ? 'The spring photos are in' : 'Adding the spring photos'}
        action={done >= TOTAL && <Button size="sm" variant="secondary" onClick={() => setDone(0)}>Add them again</Button>}
      >
        {done >= TOTAL ? (
          'They are in the catalogue, not yet in the shop.'
        ) : (
          <>
            You can leave this page; it carries on without you.
            <Progress className="mt-3" value={(done / TOTAL) * 100} label={`${done} of ${TOTAL}`} />
          </>
        )}
      </Alert>
    </div>
  )
}
