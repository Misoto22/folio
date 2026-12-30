import { ToggleButton } from '@misoto22/folio'
import { RiPushpinLine, RiStarLine } from '@remixicon/react'

/**
 * One button that stays down. The three variants differ only at rest, and all
 * of them turn solid when pressed, as a chosen segment does. The label never
 * changes with the state: aria-pressed already says on or off, and Unpin
 * announced as pressed would say the opposite of what is true.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleButton startIcon={<RiPushpinLine />}>Pin</ToggleButton>
      <ToggleButton defaultPressed startIcon={<RiPushpinLine />}>
        Pinned to top
      </ToggleButton>
      <ToggleButton variant="outline" startIcon={<RiStarLine />}>
        Star
      </ToggleButton>
      <ToggleButton variant="ghost">Wrap lines</ToggleButton>
      <ToggleButton disabled>Locked</ToggleButton>
    </div>
  )
}
