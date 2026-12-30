'use client'

import { Button, Checkbox, Sheet, SheetClose, SheetContent, SheetTrigger } from '@misoto22/folio'

const CAMERAS = [
  'Pentax 67', 'Leica M6', 'Nikon FM2', 'Hasselblad 500C', 'Contax T2', 'Mamiya 7',
  'Olympus XA', 'Rolleiflex 2.8F', 'Canon F-1', 'Minolta CLE', 'Fuji GW690', 'Bronica SQ',
]

/**
 * The shape a phone expects: docked to the bottom, with a bar to pull it away.
 * handle draws the bar and lets the panel be dragged off its edge by the bar or
 * the title, and never by the list, so a flick through the rows does not throw
 * the panel out. It closes past a quarter of its height or on a quick flick,
 * and springs back otherwise. The X stays, because not every reader can make a
 * drag. footer keeps Apply on screen while twelve rows scroll above it.
 */
export function Example() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">Filter by camera</Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        handle
        title="Camera"
        footer={
          <>
            <SheetClose asChild>
              <Button variant="secondary">Clear</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button>Apply</Button>
            </SheetClose>
          </>
        }
      >
        <div className="flex flex-col">
          {CAMERAS.map((camera) => (
            <label key={camera} className="flex min-h-11 items-center gap-3 text-sm text-(--ink-2)">
              <Checkbox />
              {camera}
            </label>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
