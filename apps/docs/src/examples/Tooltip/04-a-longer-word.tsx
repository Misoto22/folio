'use client'

import { Button, Tooltip, TooltipProvider } from '@misoto22/folio'

/**
 * variant="panel" gives the tip the ground of a menu, for a sentence instead of
 * a word. contentClassName sets how wide it may grow. It is still a tip: it
 * holds nothing to press, and what a reader must know belongs on the page.
 */
export function Example() {
  return (
    <TooltipProvider>
      <Tooltip
        variant="panel"
        contentClassName="max-w-60"
        content="Drafts are kept for thirty days after the last edit, then removed."
      >
        <Button variant="secondary">How long are drafts kept?</Button>
      </Tooltip>
    </TooltipProvider>
  )
}
