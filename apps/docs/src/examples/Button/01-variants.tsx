import { Button } from '@misoto22/folio'
import { RiDeleteBinLine, RiEditLine, RiRocketLine } from '@remixicon/react'

/**
 * The seven variants, in the order they compete for attention. variant defaults
 * to primary, so keep one to a view and give its partner secondary; outline
 * holds the same rank where the ground is already filled, and tertiary is the
 * tint one step below, for a toolbar full of equals. danger-soft opens a
 * destructive path and danger confirms it, so a row of settings does not shout
 * about the one button nobody has pressed yet.
 */
export function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button startIcon={<RiRocketLine />}>Primary</Button>
      <Button variant="secondary" startIcon={<RiEditLine />}>Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="tertiary">Tertiary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger" startIcon={<RiDeleteBinLine />}>Delete</Button>
      <Button variant="danger-soft">Remove…</Button>
    </div>
  )
}
