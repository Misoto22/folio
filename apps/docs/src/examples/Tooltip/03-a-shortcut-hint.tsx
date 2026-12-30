'use client'

import { Button, Text, Tooltip, TooltipProvider } from '@misoto22/folio'

/**
 * The control says what it does on the page; the tip only adds the shortcut,
 * which shortcut prints as a keycap in the tip's own colours. Nothing here
 * binds the key: that is the app's job, and a printed key that does nothing is
 * worse than none. A tooltip is unreachable on touch, invisible to anyone
 * scanning, and dismissed the moment focus leaves, so nothing a reader NEEDS
 * can live only in one. Nothing focusable belongs inside it either, because the
 * tip is not in the tab order. A link or a button in there is a Popover.
 */
export function Example() {
  return (
    <TooltipProvider>
      <div className="flex flex-col items-center gap-4">
        <Text size="sm" tone="muted">
          Both buttons work without the hint. It is only a faster way.
        </Text>
        <div className="flex items-center gap-3">
          <Tooltip content="Save the draft" shortcut="⌘S" side="bottom" arrow>
            <Button>Save draft</Button>
          </Tooltip>
          <Tooltip content="Publish this post" shortcut="⌘↵" side="bottom" arrow>
            <Button variant="secondary">Publish</Button>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  )
}
