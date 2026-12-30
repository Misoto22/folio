'use client'

import { Alert, Button, Spinner } from '@misoto22/folio'
import { useState } from 'react'

/**
 * A notice across the top of a page, on one line. actionPlacement end puts the
 * button beside the message and drops it below when the line runs out of room.
 * onClose draws the close control and nothing more: the alert does not remove
 * itself, because only the page knows whether the notice should come back
 * tomorrow. The second one trades the tone's glyph for a spinner while work is
 * under way. Do not make a danger dismissible while it is still true.
 */
export function Example() {
  const [isShown, setIsShown] = useState(true)

  return (
    <div className="flex w-full flex-col gap-3">
      {isShown ? (
        <Alert
          title="Version 0.25 is out."
          actionPlacement="end"
          action={<Button size="sm" variant="secondary">See what changed</Button>}
          onClose={() => setIsShown(false)}
          closeLabel="Dismiss the release notice"
        />
      ) : (
        <Button className="self-start" size="sm" variant="outline" onClick={() => setIsShown(true)}>
          Show the notice again
        </Button>
      )}
      <Alert icon={<Spinner size="md" label={null} />} title="Importing 240 frames">
        You can leave this page. The import carries on.
      </Alert>
    </div>
  )
}
