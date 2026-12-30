'use client'

import { Button, Card, CardBody, CloseButton, Text } from '@misoto22/folio'
import { useState } from 'react'

/**
 * The X removes itself from the page when it works, and the focus that was on
 * it goes with it. Whatever takes its place should be somewhere to continue
 * from; here the way back takes the focus. The label names the notice, since a
 * page with two of them would otherwise say Close twice.
 */
export function Example() {
  const [isOpen, setIsOpen] = useState(true)

  if (!isOpen) {
    return (
      <Button variant="secondary" autoFocus onClick={() => setIsOpen(true)}>
        Show the notice again
      </Button>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardBody>
        <div className="flex items-start justify-between gap-4">
          <Text size="sm">The export is ready. It stays available for seven days.</Text>
          <CloseButton label="Dismiss the export notice" size="sm" onClick={() => setIsOpen(false)} />
        </div>
      </CardBody>
    </Card>
  )
}
